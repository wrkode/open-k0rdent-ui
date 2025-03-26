import { NextRequest, NextResponse } from 'next/server';
import { getMultiClusterService, deleteMultiClusterService, updateMultiClusterService } from '@/lib/k8s-client';

/**
 * GET handler for fetching a specific multi-cluster service by name
 * 
 * @param request The NextRequest object
 * @param context The context object containing the params
 * @returns A JSON response with the service details
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  // Await the params promise to get the actual values
  const { name } = await context.params;
  
  if (!name) {
    return NextResponse.json(
      { error: 'Service name is required' },
      { status: 400 }
    );
  }
  
  // Extract the service name
  const serviceName = decodeURIComponent(name);
  
  try {
    const service = await getMultiClusterService(serviceName);
    
    return NextResponse.json(service);
  } catch (error) {
    console.error(`Error fetching service ${serviceName}:`, error);
    
    return NextResponse.json(
      { error: `Failed to fetch service: ${serviceName}` },
      { status: 404 }
    );
  }
}

/**
 * DELETE handler for removing a multi-cluster service
 */
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  
  if (!name) {
    return NextResponse.json(
      { error: 'Service name is required' },
      { status: 400 }
    );
  }
  
  const serviceName = decodeURIComponent(name);
  
  try {
    await deleteMultiClusterService(serviceName);
    
    return NextResponse.json({ 
      message: `Service ${serviceName} deleted successfully`
    });
  } catch (error) {
    console.error(`Error deleting service ${serviceName}:`, error);
    
    return NextResponse.json(
      { error: `Failed to delete service: ${serviceName}` },
      { status: 500 }
    );
  }
}

/**
 * PUT handler for updating a multi-cluster service
 */
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  
  if (!name) {
    return NextResponse.json(
      { error: 'Service name is required' },
      { status: 400 }
    );
  }
  
  const serviceName = decodeURIComponent(name);
  
  try {
    const data = await request.json();
    
    if (!data || !data.metadata || !data.spec) {
      return NextResponse.json(
        { error: 'Invalid service data provided' },
        { status: 400 }
      );
    }
    
    const result = await updateMultiClusterService(serviceName, data);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error(`Error updating service ${serviceName}:`, error);
    
    return NextResponse.json(
      { error: `Failed to update service: ${serviceName}` },
      { status: 500 }
    );
  }
} 