'use server';

import { k8sCustomObjectsClient } from '../kubernetes.server';

export type CreateServiceState = {
  success?: boolean;
  error?: string;
};

export async function createService(
  formData: FormData
): Promise<CreateServiceState> {
  try {
    const name = formData.get('name')?.toString().trim() || '';
    const priority = Number(formData.get('priority')) || 100;
    const syncMode = formData.get('syncMode')?.toString() || 'Continuous';
    const stopOnConflict = formData.get('stopOnConflict') === 'on';
    const labelSelectorRaw = formData.get('labelSelector')?.toString() || '{}';
    const servicesRaw = formData.get('services')?.toString() || '[]';

    if (!name) {
      return { success: false, error: 'Service name is required' };
    }

    let labelSelector: Record<string, string> = {};
    let services: Array<any> = [];
    try {
      labelSelector = JSON.parse(labelSelectorRaw);
      services = JSON.parse(servicesRaw);
    } catch {
      return {
        success: false,
        error: 'Invalid label selector or services format'
      };
    }

    if (!Array.isArray(services) || services.length === 0) {
      return {
        success: false,
        error: 'At least one service configuration is required'
      };
    }

    for (const service of services) {
      if (!service.name || !service.template) {
        return {
          success: false,
          error:
            'Service name and template are required for all service configurations'
        };
      }
    }

    const multiClusterService = {
      apiVersion: 'k0rdent.mirantis.com/v1alpha1',
      kind: 'MultiClusterService',
      metadata: { name },
      spec: {
        clusterSelector: { matchLabels: labelSelector },
        serviceSpec: {
          services: services.map((svc) => ({
            name: svc.name,
            namespace: svc.namespace || 'default',
            template: svc.template,
            ...(svc.values ? { values: svc.values } : {})
          })),
          priority,
          syncMode,
          stopOnConflict
        }
      }
    };

    await k8sCustomObjectsClient.createNamespacedCustomObject({
      group: 'k0rdent.mirantis.com',
      version: 'v1alpha1',
      namespace: 'default',
      plural: 'multiclusterservices',
      body: multiClusterService
    });
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error:
        err?.body?.message ||
        err?.message ||
        (err instanceof Error ? err.message : 'An error occurred')
    };
  }
}
