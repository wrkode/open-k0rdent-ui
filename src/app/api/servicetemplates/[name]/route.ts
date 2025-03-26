import { NextRequest, NextResponse } from 'next/server';
import { getServiceTemplate, deleteServiceTemplate } from '@/lib/k8s-client';

/**
 * GET handler for fetching a specific service template by name
 * 
 * @param request The NextRequest object
 * @param context The context object containing the params
 * @returns A JSON response with the template details
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  // Await the params promise to get the actual values
  const { name } = await context.params;
  
  if (!name) {
    return NextResponse.json(
      { error: 'Template name is required' },
      { status: 400 }
    );
  }
  
  // Extract the template name
  const templateName = decodeURIComponent(name);
  
  try {
    // Template namespace is kcm-system
    const namespace = 'kcm-system';
    const template = await getServiceTemplate(templateName, namespace);
    
    return NextResponse.json(template);
  } catch (error) {
    console.error(`Error fetching service template ${templateName}:`, error);
    
    return NextResponse.json(
      { error: `Failed to fetch service template: ${templateName}` },
      { status: 404 }
    );
  }
}

/**
 * DELETE handler for removing a service template
 */
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  
  if (!name) {
    return NextResponse.json(
      { error: 'Template name is required' },
      { status: 400 }
    );
  }
  
  const templateName = decodeURIComponent(name);
  
  try {
    // Template namespace is kcm-system
    const namespace = 'kcm-system';
    await deleteServiceTemplate(templateName, namespace);
    
    return NextResponse.json({ 
      message: `Service template ${templateName} deleted successfully`
    });
  } catch (error) {
    console.error(`Error deleting service template ${templateName}:`, error);
    
    return NextResponse.json(
      { error: `Failed to delete service template: ${templateName}` },
      { status: 500 }
    );
  }
} 