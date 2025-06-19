import { ClusterCreateForm } from '@/components/clusters/ClusterCreateForm';
import { listClusterTemplates, listCredentials } from '@/lib/k8s-client';

export const dynamic = 'force-dynamic';

export default async function CreateClusterPage() {
  const [templatesRes, credentialsRes] = await Promise.all([
    listClusterTemplates('kcm-system'),
    listCredentials('kcm-system')
  ]);

  const templates = templatesRes.items || [];
  const credentials = credentialsRes.items || [];
  return <ClusterCreateForm templates={templates} credentials={credentials} />;
}
