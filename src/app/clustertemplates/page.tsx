import ClusterTemplatesTable from '@/components/clustertemplates/ClusterTemplatesTable';
import Button from '@/components/ui/Button';
import { ClusterTemplate } from '@/lib/k8s-client';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';
import { Plus } from 'lucide-react';

// Prevent caching of this page
export const dynamic = 'force-dynamic';

export default async function ClusterTemplatesPage() {
  // Fetch templates on the server
  const clusterTemplates =
    await k8sCustomObjectsClient.listCustomObjectForAllNamespaces({
      plural: 'clustertemplates',
      group: 'k0rdent.mirantis.com',
      version: 'v1alpha1'
    });
  if (!clusterTemplates) {
    // Render error state
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h2 className="text-red-800 font-semibold">Error</h2>
        <p className="text-red-600">
          Failed to fetch ClusterTemplates. Please make sure k0rdent and all
          related CRDs are installed.
        </p>
      </div>
    );
  }
  const templates: ClusterTemplate[] = clusterTemplates.items || [];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Cluster Templates</h1>
        <div className="flex gap-3">
          <Button
            variant="primary"
            href="/clustertemplates/create"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Template
          </Button>
        </div>
      </div>
      <ClusterTemplatesTable templates={templates} />
    </div>
  );
}
