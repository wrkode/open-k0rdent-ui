import ClustersTable from '@/components/clusters/ClustersTable';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

// Prevent caching of this page
export const dynamic = 'force-dynamic';

export default async function ClustersPage() {
  let clusters: any[] = [];
  let availableNamespaces: string[] = [];

  const data = await k8sCustomObjectsClient.listCustomObjectForAllNamespaces({
    group: 'k0rdent.mirantis.com',
    version: 'v1beta1',
    plural: 'clusterdeployments'
  });

  clusters = data?.items ?? [];
  availableNamespaces = [
    ...new Set(clusters.map((cluster: any) => cluster.metadata.namespace))
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Clusters</h1>
      <ClustersTable
        clusters={clusters}
        availableNamespaces={availableNamespaces}
      />
    </div>
  );
}
