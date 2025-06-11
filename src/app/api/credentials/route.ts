import { K0rdentResource, listCredentials } from '@/lib/k8s-client';
import { NextRequest, NextResponse } from 'next/server';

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
          console.log(`Fetching credentials from namespace: ${ns}`);
          const data = await listCredentials(ns);
          // Add namespace to each item for reference
          if (data && data.items && Array.isArray(data.items)) {
            console.log(
              `Found ${data.items.length} credentials in namespace ${ns}`
            );
            data.items.forEach((item) => {
              if (item.metadata) {
                // Ensure namespace is set properly
                item.metadata.namespace = ns;
              }
            });
            allCredentials.items = [...allCredentials.items, ...data.items];
          } else {
            console.log(
              `No credentials found in namespace ${ns} or unexpected response format`,
              data
            );
          }
        } catch (nsError) {
          console.warn(
            `Error fetching credentials from namespace ${ns}:`,
            nsError
          );
          // Continue with other namespaces
        }
      }

      console.log(
        `Returning total of ${allCredentials.items.length} credentials from all namespaces`
      );
      return NextResponse.json(allCredentials);
    } else {
      // Default to kcm-system since that's where Credentials are typically installed
      const namespace = searchParams.get('namespace') || 'kcm-system';

      // Fetch credentials from Kubernetes API
      console.log(`Fetching credentials from single namespace: ${namespace}`);
      const data = await listCredentials(namespace);

      if (!data || !data.items) {
        console.warn(
          `Unexpected response format from credentials API for namespace ${namespace}:`,
          data
        );
        return NextResponse.json({ items: [] }); // Return empty array instead of error
      }

      console.log(
        `Found ${data.items.length} credentials in namespace ${namespace}`
      );
      return NextResponse.json(data);
    }
  } catch (error) {
    console.error('Error processing credentials request:', error);
    // Return empty items array instead of error for better UX
    return NextResponse.json(
      { items: [], error: 'Failed to fetch credentials' },
      { status: 200 } // Use 200 instead of 500 to prevent UI from breaking
    );
  }
}
