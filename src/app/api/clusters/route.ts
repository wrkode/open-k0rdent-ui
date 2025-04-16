import { NextRequest, NextResponse } from 'next/server';
import { listClusterDeployments, getClusterTemplate } from '@/lib/k8s-client';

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
              templateVersionsCache.set(templateName, { k8sVersion, template: templateData });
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
              cluster.status.availableUpgrades = templateData.status.availableUpgrades;
            }
          }
        } catch (error) {
          console.error(`Error fetching template ${templateName}:`, error);
        }
      }
    }
    
    return NextResponse.json(data);
  } catch (error) {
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
export async function POST(req: NextRequest) {
  try {
    // Default to kcm-system since that's where ClusterDeployments are installed
    const { resource, namespace = 'kcm-system', credentialNamespace } = await req.json();
    
    // Validation
    if (!resource || !resource.metadata || !resource.metadata.name) {
      return NextResponse.json(
        { error: 'Invalid resource data. Resource metadata and name are required.' },
        { status: 400 }
      );
    }
    
    if (!resource.spec || !resource.spec.template) {
      return NextResponse.json(
        { error: 'Invalid resource data. Template is required in the spec.' },
        { status: 400 }
      );
    }
    
    // If a different credential namespace is specified, modify the credential to be fully qualified
    if (credentialNamespace && credentialNamespace !== 'kcm-system' && resource.spec.credential) {
      // Add the namespace to the credential name if it's in a different namespace
      const credentialName = resource.spec.credential;
      console.log(`Using credential ${credentialName} from namespace ${credentialNamespace}`);
      
      // To reference a credential in a different namespace, we need to use the fully qualified name
      // Since the k0rdent controller knows how to handle credentials from different namespaces,
      // we can modify the request to include this information
      resource.spec.credential = `${credentialName}`;
      resource.spec.credentialNamespace = credentialNamespace;
    }
    
    // Create the resource in Kubernetes
    const { createClusterDeployment } = await import('@/lib/k8s-client');
    const result = await createClusterDeployment(namespace, resource);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error creating cluster deployment:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create cluster deployment' },
      { status: 500 }
    );
  }
} 