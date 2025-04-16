import { NextRequest, NextResponse } from 'next/server';
import { listCredentials, K0rdentResource } from '@/lib/k8s-client';

/**
 * API route to fetch all credentials
 * When running in-cluster, this uses the service account mounted credentials
 * 
 * Query parameters:
 * - namespace: Specify a namespace to fetch credentials from (default: kcm-system)
 * - all: Set to 'true' to fetch from all namespaces
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fetchAll = searchParams.get('all') === 'true';
  
  try {
    if (fetchAll) {
      // If all=true, fetch credentials from all namespaces
      // We need to make multiple calls, one for each namespace
      // For now, let's check some common namespaces where credentials might be stored
      const namespaces = ['kcm-system', 'default', 'kube-system'];
      const allCredentials: { items: K0rdentResource[] } = { items: [] };
      
      for (const ns of namespaces) {
        try {
          const data = await listCredentials(ns);
          // Add namespace to each item for reference
          if (data.items && Array.isArray(data.items)) {
            data.items.forEach(item => {
              if (item.metadata) {
                // Ensure namespace is set properly
                item.metadata.namespace = ns;
              }
            });
            allCredentials.items = [...allCredentials.items, ...data.items];
          }
        } catch (nsError) {
          console.warn(`Error fetching credentials from namespace ${ns}:`, nsError);
          // Continue with other namespaces
        }
      }
      
      return NextResponse.json(allCredentials);
    } else {
      // Default to kcm-system since that's where Credentials are typically installed
      const namespace = searchParams.get('namespace') || 'kcm-system';
      
      // Fetch credentials from Kubernetes API
      const data = await listCredentials(namespace);
      return NextResponse.json(data);
    }
  } catch (error) {
    console.error('Error processing credentials request:', error);
    return NextResponse.json(
      { error: 'Failed to fetch credentials' },
      { status: 500 }
    );
  }
} 