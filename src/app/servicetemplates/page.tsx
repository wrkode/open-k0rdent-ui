import ServiceTemplatesTable from '@/components/servicetemplates/ServiceTemplatesTable';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

// Prevent caching of this page
export const dynamic = 'force-dynamic';

export default async function ServiceTemplatesPage() {
  let serviceTemplates = [];

  const result = await k8sCustomObjectsClient.listCustomObjectForAllNamespaces({
    plural: 'servicetemplates',
    group: 'k0rdent.mirantis.com',
    version: 'v1beta1'
  });
  serviceTemplates = result.items || [];

  return (
    <div className="p-6">
      <ServiceTemplatesTable initialServiceTemplates={serviceTemplates} />
    </div>
  );
}
