import { NextRequest, NextResponse } from 'next/server';
import { getClusterTemplate } from '@/lib/k8s-client';

/**
 * GET handler for fetching a specific template by name
 * 
 * @param request The NextRequest object
 * @param { params } The context object containing the params
 * @returns A JSON response with the template details
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { name: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const namespace = searchParams.get('namespace') || 'kcm-system';
    const name = params.name;
    
    const template = await getClusterTemplate(name, namespace);
    return NextResponse.json(template);
  } catch (error: any) {
    console.error(`Error fetching template ${params.name}:`, error);
    return NextResponse.json(
      { error: `Failed to fetch cluster template: ${error.message}` },
      { status: 500 }
    );
  }
} 