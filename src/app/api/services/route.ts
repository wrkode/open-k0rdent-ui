import {
  createMultiClusterService,
  listMultiClusterServices
} from '@/lib/k8s-client';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET handler for fetching all multi-cluster services
 *
 * @param request The NextRequest object
 * @returns A JSON response with the list of multi-cluster services
 */
export async function GET(request: NextRequest) {
  try {
    const data = await listMultiClusterServices();

    // Return the data wrapped in an object with 'items' property
    // to match the format expected by the dashboard
    return NextResponse.json({ items: data });
  } catch (error) {
    console.error('Error fetching services:', error);

    return NextResponse.json(
      { error: 'Failed to fetch multi-cluster services' },
      { status: 500 }
    );
  }
}

/**
 * API route to create a new multi-cluster service
 */
export async function POST(req: NextRequest) {
  try {
    const { resource } = await req.json();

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
      !resource.spec.clusterSelector ||
      !resource.spec.serviceSpec
    ) {
      return NextResponse.json(
        {
          error:
            'Invalid resource data. Cluster selector and service spec are required.'
        },
        { status: 400 }
      );
    }

    // Create the resource in Kubernetes
    const result = await createMultiClusterService(resource);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Error creating multi-cluster service:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create multi-cluster service' },
      { status: 500 }
    );
  }
}
