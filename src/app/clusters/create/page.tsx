import { ClusterCreateForm } from '@/components/clusters/ClusterCreateForm';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

export const dynamic = 'force-dynamic';

export default async function CreateClusterPage() {
  const [templatesRes, credentialsRes] = await Promise.all([
    k8sCustomObjectsClient.listCustomObjectForAllNamespaces({
      group: 'k0rdent.mirantis.com',
      version: 'v1beta1',
      plural: 'clustertemplates'
    }),
    k8sCustomObjectsClient.listCustomObjectForAllNamespaces({
      group: 'k0rdent.mirantis.com',
      version: 'v1beta1',
      plural: 'credentials'
    })
  ]);

  const templates = templatesRes.items || [];
  const credentials = credentialsRes.items || [];
  return <ClusterCreateForm templates={templates} credentials={credentials} />;
}
