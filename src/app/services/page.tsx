import ServicesTable from '@/components/services/ServicesTable';
import {
  listMultiClusterServices,
  MultiClusterService
} from '@/lib/k8s-client';

export default async function ServicesPage() {
  let services: MultiClusterService[] = [];
  let error: string | null = null;
  try {
    services = await listMultiClusterServices();
  } catch (err) {
    error = err instanceof Error ? err.message : 'An error occurred';
  }

  return (
    <div className="p-6">
      <ServicesTable services={services} error={error} />
    </div>
  );
}
