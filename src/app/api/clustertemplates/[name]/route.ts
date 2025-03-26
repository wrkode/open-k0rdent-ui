import { NextRequest, NextResponse } from 'next/server';
import { getClusterTemplate } from '@/lib/k8s-client';

/**
 * GET handler for fetching a specific template by name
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
    const template = await getClusterTemplate(templateName, namespace);
    
    return NextResponse.json(template);
  } catch (error) {
    console.error(`Error fetching template ${templateName}:`, error);
    
    return NextResponse.json(
      { error: `Failed to fetch template: ${templateName}` },
      { status: 404 }
    );
  }
} 