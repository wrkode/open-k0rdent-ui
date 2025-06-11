import { createServiceTemplate, listServiceTemplates } from '@/lib/k8s-client';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET handler for fetching all service templates
 *
 * @param request The NextRequest object
 * @returns A JSON response with the list of service templates
 */
export async function GET(request: NextRequest) {
  try {
    // ServiceTemplates are typically in the kcm-system namespace
    const namespace = 'kcm-system';
    const data = await listServiceTemplates(namespace);

    // Format the response as a proper list
    return NextResponse.json({ items: data });
  } catch (error) {
    console.error('Error fetching service templates:', error);

    return NextResponse.json(
      { error: 'Failed to fetch service templates' },
      { status: 500 }
    );
  }
}

/**
 * API route to create a new service template
 */
export async function POST(req: NextRequest) {
  try {
    // Default to kcm-system since that's where ServiceTemplates are installed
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

    if (
      !resource.spec ||
      !resource.spec.helm ||
      !resource.spec.helm.chartSpec
    ) {
      return NextResponse.json(
        {
          error:
            'Invalid resource data. Helm chart spec is required in the spec.'
        },
        { status: 400 }
      );
    }

    // Create the resource in Kubernetes
    const result = await createServiceTemplate(namespace, resource);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error creating service template:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create service template' },
      { status: 500 }
    );
  }
}
