import {
  createClusterDeployment,
  getClusterTemplate,
  listClusterDeployments
} from '@/lib/k8s-client';
import { NextRequest, NextResponse } from 'next/server';

/**
 * API route to fetch all cluster deployments
 * When running in-cluster, this uses the service account mounted credentials
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // Default to kcm-system since that's where ClusterDeployments are installed
  const namespace = searchParams.get('namespace') || 'kcm-system';

  try {
    // Fetch cluster deployments from Kubernetes API
    const data = await listClusterDeployments(namespace);

    // Get template information for each cluster to enrich with k8s version
    if (data && data.items && data.items.length > 0) {
      const templateVersionsCache = new Map();

      // Process each cluster to add k8s version if not already present
      for (const cluster of data.items) {
        // Skip if already has k8s version
        if (cluster.status?.k8sVersion) continue;

        // Get template information
        const templateName = cluster.spec.template;
        if (!templateName) continue;

        try {
          // Check cache first to avoid duplicate requests
          let k8sVersion = null;
          let templateData = null;

          if (templateVersionsCache.has(templateName)) {
            const cached = templateVersionsCache.get(templateName);
            k8sVersion = cached.k8sVersion;
            templateData = cached.template;
          } else {
            // Fetch template details
            templateData = await getClusterTemplate(templateName, namespace);
            if (templateData && templateData.status?.config?.k0s?.version) {
              // Extract k8s version from k0s version (like v1.31.5+k0s.0)
              k8sVersion = templateData.status.config.k0s.version.split('+')[0];
              templateVersionsCache.set(templateName, {
                k8sVersion,
                template: templateData
              });
            }
          }

          // Add k8s version to cluster status
          if (k8sVersion) {
            if (!cluster.status) {
              cluster.status = {};
            }
            cluster.status.k8sVersion = k8sVersion;

            // Add available upgrades if the template provides upgrade options
            if (templateData?.status?.availableUpgrades?.length > 0) {
              cluster.status.availableUpgrades =
                templateData.status.availableUpgrades;
            }
          }
        } catch (error: any) {
          console.error(`Error fetching template ${templateName}:`, error);
        }
      }
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error processing cluster deployments request:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cluster deployments' },
      { status: 500 }
    );
  }
}

/**
 * API route to create a new cluster deployment
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      resource,
      namespace = 'kcm-system',
      credentialNamespace = 'kcm-system'
    } = body;

    // Add template info for adopted clusters if not provided
    const isAdoptedCluster =
      resource.spec?.template === 'adopted-cluster' ||
      (resource.spec?.config?.kubeconfig && !resource.spec?.template);

    // For adopted clusters with no template, set it to a fixed value
    if (isAdoptedCluster && !resource.spec.template) {
      resource.spec.template = 'adopted-cluster';
    }

    // Handle kubeconfig for adopted clusters - create a secret if kubeconfig is provided
    if (isAdoptedCluster && resource.spec?.config?.kubeconfig) {
      const kubeconfigBase64 = resource.spec.config.kubeconfig;
      const secretName = `${resource.metadata.name}-kubeconfig`;

      console.log(
        `Creating kubeconfig secret for adopted cluster: ${resource.metadata.name}`
      );

      // Create a Secret for the kubeconfig
      const kubeconfigSecret = {
        apiVersion: 'v1',
        kind: 'Secret',
        metadata: {
          name: secretName,
          namespace: namespace
        },
        type: 'Opaque',
        data: {
          kubeconfig: kubeconfigBase64
        }
      };

      try {
        // Create the kubeconfig secret
        const secretUrl = `/api/v1/namespaces/${namespace}/secrets`;
        console.log(
          `Sending secret creation request to: ${process.env.KUBERNETES_API_URL || ''}${secretUrl}`
        );

        // Remove the kubeconfig from the cluster deployment config
        // so it doesn't get stored in the CR as well
        delete resource.spec.config.kubeconfig;

        // Add reference to the kubeconfig secret in the cluster deployment
        resource.spec.kubeconfigRef = {
          name: secretName,
          namespace: namespace
        };

        // Create the secret first - Check if it already exists
        try {
          const checkResponse = await fetch(
            `${process.env.KUBERNETES_API_URL || ''}${secretUrl}/${secretName}`,
            {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.KUBERNETES_TOKEN || ''}`
              }
            }
          );

          if (checkResponse.ok) {
            console.log(
              `Secret ${secretName} already exists, will use existing secret`
            );
          } else if (checkResponse.status === 404) {
            // Secret doesn't exist, create it
            const secretResponse = await fetch(
              `${process.env.KUBERNETES_API_URL || ''}${secretUrl}`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${process.env.KUBERNETES_TOKEN || ''}`
                },
                body: JSON.stringify(kubeconfigSecret)
              }
            );

            if (!secretResponse.ok) {
              const secretErrorText = await secretResponse.text();
              throw new Error(
                `Failed to create kubeconfig secret: ${secretErrorText}`
              );
            }

            console.log(
              `Created kubeconfig secret ${secretName} for cluster ${resource.metadata.name}`
            );
          } else {
            throw new Error(
              `Unexpected status when checking for secret: ${checkResponse.status}`
            );
          }
        } catch (error) {
          if (error instanceof Error && error.message.includes('404')) {
            // Try creating it directly
            const secretResponse = await fetch(
              `${process.env.KUBERNETES_API_URL || ''}${secretUrl}`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${process.env.KUBERNETES_TOKEN || ''}`
                },
                body: JSON.stringify(kubeconfigSecret)
              }
            );

            if (!secretResponse.ok) {
              const secretErrorText = await secretResponse.text();
              throw new Error(
                `Failed to create kubeconfig secret: ${secretErrorText}`
              );
            }
          } else {
            throw error;
          }
        }
      } catch (secretError) {
        console.error('Error creating kubeconfig secret:', secretError);
        const errorMessage =
          secretError instanceof Error ? secretError.message : 'Unknown error';
        return NextResponse.json(
          { error: `Failed to create kubeconfig secret: ${errorMessage}` },
          { status: 500 }
        );
      }
    }

    // Add a credential for adopted clusters that don't have one
    if (isAdoptedCluster && !resource.spec?.credential) {
      // According to K0RDENT docs, all clusters (including adopted ones) need a credential
      console.warn(
        'Warning: No credential specified for adopted cluster - this may cause validation errors'
      );

      // Ensure other required fields for adopted clusters
      if (!resource.spec.config.publicIP) resource.spec.config.publicIP = false;
      if (!resource.spec.config.region)
        resource.spec.config.region = 'external';
    }

    // Continue with creating the cluster deployment as usual
    const result = await createClusterDeployment(namespace, resource);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error creating cluster:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to create cluster';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
