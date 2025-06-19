import ServiceTemplateDetail from '@/components/servicetemplates/ServiceTemplateDetail';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

interface PageProps {
  params: { name: string };
}

export default async function ServiceTemplateDetailPage({ params }: PageProps) {
  const name = params.name;
  const template = await k8sCustomObjectsClient.getNamespacedCustomObject({
    group: 'k0rdent.mirantis.com',
    version: 'v1alpha1',
    namespace: 'kcm-system',
    plural: 'servicetemplates',
    name: name
  });

  return <ServiceTemplateDetail template={template} />;
}
