import { NextRequest, NextResponse } from 'next/server';
import { listCredentials } from '@/lib/k8s-client';

/**
 * API route to fetch all credentials
 * When running in-cluster, this uses the service account mounted credentials
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // Default to kcm-system since that's where Credentials are typically installed
  const namespace = searchParams.get('namespace') || 'kcm-system';
  
  try {
    // Fetch credentials from Kubernetes API
    const data = await listCredentials(namespace);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error processing credentials request:', error);
    return NextResponse.json(
      { error: 'Failed to fetch credentials' },
      { status: 500 }
    );
  }
} 