import { getClusterDeployment } from '@/lib/k8s-client';
import { NextRequest, NextResponse } from 'next/server';

interface RouteParams {
  params: Promise<{
    name: string;
  }>;
}

// API endpoint to get cluster deployment as YAML
export async function GET(req: NextRequest, props: RouteParams) {
  const params = await props.params;
  try {
    const { name } = params;
    const { searchParams } = new URL(req.url);
    // Default to kcm-system namespace where the clusters are actually deployed
    const namespace = searchParams.get('namespace') || 'kcm-system';

    // Fetch the cluster deployment from Kubernetes API
    console.log(
      `Fetching cluster deployment YAML for ${name} in namespace ${namespace}`
    );
    const deployment = await getClusterDeployment(name, namespace);

    // Return the deployment object as-is for client-side YAML conversion
    return NextResponse.json(deployment);
  } catch (error) {
    console.error('Error processing cluster deployment YAML request:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cluster deployment YAML' },
      { status: 500 }
    );
  }
}
