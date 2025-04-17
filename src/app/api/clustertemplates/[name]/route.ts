import { NextRequest, NextResponse } from 'next/server';
import { getClusterTemplate } from '@/lib/k8s-client';

interface RouteParams {
  params: Promise<{
    name: string;
  }>;
}

/**
 * GET handler for fetching a specific template by name
 * 
 * @param request The NextRequest object
 * @param props The route parameters
 * @returns A JSON response with the template details
 */
export async function GET(
  request: NextRequest,
  props: RouteParams
) {
  try {
    const params = await props.params;
    const { name } = params;
    const { searchParams } = new URL(request.url);
    const namespace = searchParams.get('namespace') || 'kcm-system';
    
    const template = await getClusterTemplate(name, namespace);
    return NextResponse.json(template);
  } catch (error: any) {
    console.error(`Error fetching template:`, error);
    return NextResponse.json(
      { error: `Failed to fetch cluster template: ${error.message}` },
      { status: 500 }
    );
  }
} 