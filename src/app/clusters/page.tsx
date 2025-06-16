import ClustersTable from '@/components/clusters/ClustersTable';
import { ClusterDeployment, listClusterDeployments } from '@/lib/k8s-client';

export default async function ClustersPage() {
  // Fetch all clusters in all namespaces (assuming 'kcm-system' is the main one)
  // If you want to fetch from all namespaces, you may need to aggregate results
  // Here, we fetch from 'kcm-system' as in the original code
  let clusters: ClusterDeployment[] = [];
  let error: string | null = null;
  let availableNamespaces: string[] = [];

  try {
    const data = await listClusterDeployments('kcm-system');
    clusters = data.items || [];
    availableNamespaces = [
      ...new Set(
        clusters.map((cluster: ClusterDeployment) => cluster.metadata.namespace)
      )
    ];
  } catch (err: any) {
    error = err instanceof Error ? err.message : 'An error occurred';
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Clusters</h1>
      <ClustersTable
        clusters={clusters}
        availableNamespaces={availableNamespaces}
        error={error}
      />
    </div>
  );
}
