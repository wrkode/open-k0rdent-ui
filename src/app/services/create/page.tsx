import { CreateServiceForm } from '@/components/services/CreateServiceForm';
import BackLink from '@/components/ui/BackLink';
import Button from '@/components/ui/Button';
import { ServiceTemplate } from '@/lib/k8s-client';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

// Prevent caching of this page
export const dynamic = 'force-dynamic';

async function fetchServiceTemplates(): Promise<ServiceTemplate[]> {
  const namespace = 'kcm-system';
  const res = await k8sCustomObjectsClient.listNamespacedCustomObject({
    plural: 'servicetemplates',
    group: 'k0rdent.mirantis.com',
    version: 'v1beta1',
    namespace
  });
  return (res.items || []) as ServiceTemplate[];
}

async function createMultiClusterServiceAction(formData: FormData) {
  'use server';
  const name = formData.get('name') as string;
  const priority = Number(formData.get('priority'));
  const syncMode = formData.get('syncMode') as string;
  const stopOnConflict = formData.get('stopOnConflict') === 'on';
  const labelKeys = formData.getAll('labelKey') as string[];
  const labelValues = formData.getAll('labelValue') as string[];
  const labelSelector: Record<string, string> = {};
  labelKeys.forEach((key, i) => {
    if (key && labelValues[i]) {
      labelSelector[key] = labelValues[i];
    }
  });
  const serviceNames = formData.getAll('serviceName') as string[];
  const serviceNamespaces = formData.getAll('serviceNamespace') as string[];
  const serviceTemplates = formData.getAll('serviceTemplate') as string[];
  const serviceValues = formData.getAll('serviceValues') as string[];
  const services = serviceNames.map((name, i) => ({
    name,
    namespace: serviceNamespaces[i] || 'default',
    template: serviceTemplates[i],
    values: serviceValues[i] || ''
  }));
  const resource = {
    apiVersion: 'k0rdent.mirantis.com/v1beta1',
    kind: 'MultiClusterService',
    metadata: { name },
    spec: {
      clusterSelector: { matchLabels: labelSelector },
      serviceSpec: {
        services: services.map((svc) => ({
          name: svc.name,
          namespace: svc.namespace,
          template: svc.template,
          ...(svc.values ? { values: svc.values } : {})
        })),
        priority,
        syncMode,
        stopOnConflict
      }
    }
  };
  await k8sCustomObjectsClient.createClusterCustomObject({
    plural: 'multiclusterservices',
    group: 'k0rdent.mirantis.com',
    version: 'v1beta1',
    body: resource
  });
  revalidatePath('/services');
  redirect('/services');
}

export default async function CreateServicePage() {
  const templates = await fetchServiceTemplates();
  const hasTemplates = templates.length > 0;
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Create New Service</h1>
        <BackLink href="/services">Back to Services</BackLink>
      </div>
      {!hasTemplates ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 text-center">
            <h2 className="text-xl font-medium text-gray-900 mb-4">
              No Service Templates Available
            </h2>
            <p className="text-gray-600 mb-6">
              You need to create a service template before you can create a
              multi-cluster service.
            </p>
            <Button href="/servicetemplates/create" variant="primary">
              Create Service Template
            </Button>
          </div>
        </div>
      ) : (
        <CreateServiceForm
          templates={templates}
          createAction={createMultiClusterServiceAction}
        />
      )}
    </div>
  );
}
