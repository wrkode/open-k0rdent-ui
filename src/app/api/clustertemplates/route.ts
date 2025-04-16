import { NextRequest, NextResponse } from 'next/server';
import { listClusterTemplates, getClusterTemplate } from '@/lib/k8s-client';

/**
 * GET handler for fetching all cluster templates
 * 
 * @param request The NextRequest object
 * @returns A JSON response with the list of cluster templates
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const namespace = searchParams.get('namespace') || 'kcm-system';
    
    const templates = await listClusterTemplates(namespace);
    return NextResponse.json(templates);
  } catch (error: any) {
    console.error('Error fetching cluster templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cluster templates' },
      { status: 500 }
    );
  }
}

/**
 * GET handler for fetching a cluster template by name
 * 
 * @param name The name of the cluster template
 * @param namespace The namespace of the cluster template
 * @returns A JSON response with the cluster template
 */
export async function getTemplateByName(name: string, namespace = 'kcm-system') {
  try {
    const template = await getClusterTemplate(name, namespace);
    return template;
  } catch (error) {
    console.error(`Error fetching template ${name}:`, error);
    throw error;
  }
}

/**
 * API route to create a new cluster template
 */
export async function POST(req: NextRequest) {
  try {
    // Default to kcm-system since that's where ClusterTemplates are installed
    const { resource, namespace = 'kcm-system' } = await req.json();
    
    // Validation
    if (!resource || !resource.metadata || !resource.metadata.name) {
      return NextResponse.json(
        { error: 'Invalid resource data. Resource metadata and name are required.' },
        { status: 400 }
      );
    }
    
    if (!resource.spec || !resource.spec.helm || !resource.spec.helm.chartSpec) {
      return NextResponse.json(
        { error: 'Invalid resource data. Helm chart spec is required in the spec.' },
        { status: 400 }
      );
    }
    
    // Create the resource in Kubernetes
    const { createClusterTemplate } = await import('@/lib/k8s-client');
    const result = await createClusterTemplate(namespace, resource);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error creating cluster template:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create cluster template' },
      { status: 500 }
    );
  }
} 