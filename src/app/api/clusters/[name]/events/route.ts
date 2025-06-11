import { getKubernetesEvents } from '@/lib/k8s-client';
import { NextRequest, NextResponse } from 'next/server';

interface RouteParams {
  params: Promise<{ name: string }>;
}

interface EventSource {
  component?: string;
  host?: string;
}

interface InvolvedObject {
  kind: string;
  name: string;
  namespace: string;
}

interface K8sEvent {
  metadata: {
    uid: string;
    name: string;
    namespace: string;
  };
  type: string;
  reason: string;
  message: string;
  count: number;
  firstTimestamp: string;
  lastTimestamp: string;
  involvedObject: InvolvedObject;
  source: EventSource;
}

interface FormattedEvent {
  id: string;
  type: string;
  reason: string;
  message: string;
  count: number;
  firstTimestamp: string;
  lastTimestamp: string;
  involvedObject: InvolvedObject;
  source: EventSource;
}

// API route to get events for a specific cluster
export async function GET(req: NextRequest, props: RouteParams) {
  const params = await props.params;
  try {
    const { name } = params;
    const { searchParams } = new URL(req.url);
    // Default to kcm-system namespace where the clusters are typically deployed
    const namespace = searchParams.get('namespace') || 'kcm-system';

    console.log(
      `Fetching events for cluster ${name} in namespace ${namespace}`
    );

    // Fetch events related to the cluster using the k8s-client function
    // We'll get events for the ClusterDeployment and any related resources
    const response = await getKubernetesEvents(
      name,
      namespace,
      'ClusterDeployment'
    );

    const events = (response.items as K8sEvent[]) || [];

    // Filter and transform events to a more usable format
    const formattedEvents: FormattedEvent[] = events.map((event: K8sEvent) => ({
      id: event.metadata.uid,
      type: event.type, // Normal or Warning
      reason: event.reason,
      message: event.message,
      count: event.count || 1,
      firstTimestamp: event.firstTimestamp,
      lastTimestamp: event.lastTimestamp,
      involvedObject: {
        kind: event.involvedObject.kind,
        name: event.involvedObject.name,
        namespace: event.involvedObject.namespace
      },
      source: event.source
    }));

    // Sort events by timestamp, most recent first
    formattedEvents.sort((a: FormattedEvent, b: FormattedEvent) => {
      return (
        new Date(b.lastTimestamp).getTime() -
        new Date(a.lastTimestamp).getTime()
      );
    });

    return NextResponse.json({ events: formattedEvents });
  } catch (error) {
    console.error('Error fetching cluster events:', error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to fetch cluster events'
      },
      { status: 500 }
    );
  }
}
