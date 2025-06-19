import ClusterDetail from '@/components/clusters/ClusterDetail';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

export const dynamic = 'force-dynamic';

export default async function ClusterDetailPage({
  params
}: {
  params: Promise<{ name: string }>;
}) {
  const name = (await params).name;

  const cluster = await k8sCustomObjectsClient.getNamespacedCustomObject({
    group: 'k0rdent.mirantis.com',
    version: 'v1alpha1',
    namespace: 'kcm-system',
    plural: 'clusterdeployments',
    name: name
  });

  return <ClusterDetail cluster={cluster} />;
}
