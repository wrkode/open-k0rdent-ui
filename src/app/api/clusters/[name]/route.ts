import {
  deleteClusterDeployment,
  getClusterDeployment,
  getClusterTemplate,
  updateClusterDeployment
} from '@/lib/k8s-client';
import { NextRequest, NextResponse } from 'next/server';

interface RouteParams {
  params: Promise<{
    name: string;
  }>;
}

// API route to get a specific cluster deployment
export async function GET(req: NextRequest, props: RouteParams) {
  const params = await props.params;
  try {
    const { name } = params;
    const { searchParams } = new URL(req.url);
    // Default to kcm-system namespace where the clusters are actually deployed
    const namespace = searchParams.get('namespace') || 'kcm-system';

    // Fetch the cluster deployment from Kubernetes API
    console.log(
      `Fetching cluster deployment ${name} in namespace ${namespace}`
    );
    const deployment = await getClusterDeployment(name, namespace);

    // Check if we need to get additional information from the template
    if (
      deployment &&
      deployment.spec.template &&
      !deployment.status?.k8sVersion
    ) {
      try {
        // Get the template to extract k8s version
        const template = await getClusterTemplate(
          deployment.spec.template,
          namespace
        );
        if (template && template.status?.config?.k0s?.version) {
          // Extract the k8s version from the k0s version (usually in format v1.31.5+k0s.0)
          const k0sVersion = template.status.config.k0s.version;
          const k8sVersion = k0sVersion.split('+')[0]; // Get just the k8s part

          // Add k8s version to the deployment status
          if (!deployment.status) {
            deployment.status = {};
          }
          deployment.status.k8sVersion = k8sVersion;

          // Add available upgrades if the template provides them
          if (
            template.status?.availableUpgrades &&
            template.status.availableUpgrades.length > 0
          ) {
            deployment.status.availableUpgrades =
              template.status.availableUpgrades;
          }
        }
      } catch (templateError) {
        console.warn(
          `Could not fetch template information for ${deployment.spec.template}:`,
          templateError
        );
      }
    }

    return NextResponse.json(deployment);
  } catch (error) {
    console.error('Error processing cluster deployment request:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cluster deployment' },
      { status: 500 }
    );
  }
}

// API route to update a specific cluster deployment
export async function PUT(req: NextRequest, props: RouteParams) {
  const params = await props.params;
  try {
    const { name } = params;
    const { resource, namespace = 'kcm-system' } = await req.json();

    // Validation
    if (!resource || !resource.metadata || !resource.metadata.name) {
      return NextResponse.json(
        {
          error:
            'Invalid resource data. Resource metadata and name are required.'
        },
        { status: 400 }
      );
    }

    // Make sure the resource name in the URL matches the one in the body
    if (resource.metadata.name !== name) {
      return NextResponse.json(
        {
          error: 'Resource name in the URL does not match the one in the body.'
        },
        { status: 400 }
      );
    }

    // Update the resource in Kubernetes
    const result = await updateClusterDeployment(name, resource, namespace);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error(`Error updating cluster deployment ${params.name}:`, error);
    return NextResponse.json(
      { error: error.message || 'Failed to update cluster deployment' },
      { status: 500 }
    );
  }
}

// API route to delete a specific cluster deployment
export async function DELETE(req: NextRequest, props: RouteParams) {
  const params = await props.params;
  try {
    const { name } = params;
    const { searchParams } = new URL(req.url);
    const namespace = searchParams.get('namespace') || 'kcm-system';

    // Delete the resource from Kubernetes
    const result = await deleteClusterDeployment(name, namespace);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error(`Error deleting cluster deployment ${params.name}:`, error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete cluster deployment' },
      { status: 500 }
    );
  }
}
