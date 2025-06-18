import AdoptClusterForm from '@/components/adopt/AdoptClusterForm';
import { type ClusterTemplate } from '@/lib/k8s-client';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

export const dynamic = 'force-dynamic';

async function fetchTemplatesAndCredentials() {
  // Fetch templates from k8s-client
  const templatesData = await k8sCustomObjectsClient.listClusterCustomObject({
    group: 'k0rdent.mirantis.com',
    version: 'v1beta1',
    plural: 'clustertemplates'
  });

  const adoptedTemplates = (templatesData.items || []).filter(
    (template: ClusterTemplate) => template.metadata.name.includes('adopted-')
  );

  // Fetch credentials from k8s-client
  const credentialsData = await k8sCustomObjectsClient.listClusterCustomObject({
    group: 'k0rdent.mirantis.com',
    version: 'v1beta1',
    plural: 'credentials'
  });
  const credentials = Array.isArray(credentialsData.items)
    ? credentialsData.items
    : [];

  return { templates: adoptedTemplates, credentials };
}

export default async function AdoptClusterPage() {
  const { templates, credentials } = await fetchTemplatesAndCredentials();
  return <AdoptClusterForm templates={templates} credentials={credentials} />;
}
