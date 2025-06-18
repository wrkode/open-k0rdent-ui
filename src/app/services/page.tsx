import ServicesTable from '@/components/services/ServicesTable';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  const services =
    await k8sCustomObjectsClient.listCustomObjectForAllNamespaces({
      group: 'k0rdent.mirantis.com',
      version: 'v1beta1',
      plural: 'multiclusterservices'
    });

  return (
    <div className="p-6">
      <ServicesTable services={services.items ?? []} />
    </div>
  );
}
