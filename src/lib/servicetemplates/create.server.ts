'use server';

import { k8sCustomObjectsClient } from '../kubernetes.server';

export type CreateServiceTemplateState = {
  success?: boolean;
  error?: string;
};

export async function createServiceTemplate(
  formData: FormData
): Promise<CreateServiceTemplateState> {
  try {
    const catalogUrl = formData.get('catalogUrl')?.toString() || '';
    const isCatalogAddon = Boolean(catalogUrl);
    const chartName = isCatalogAddon
      ? catalogUrl.split('/apps/')[1]?.split('/')[0] || ''
      : '';
    const name = formData.get('name')?.toString().trim() || '';
    const namespace = 'kcm-system';
    const chart = formData.get('chart')?.toString().trim() || chartName;
    const chartVersion = formData.get('chartVersion')?.toString().trim() || '';
    const helmRepo = isCatalogAddon
      ? 'k0rdent-catalog'
      : formData.get('helmRepo')?.toString().trim() || '';
    const description = formData.get('description')?.toString().trim() || '';
    const k8sConstraint = '>= 1.25.0';

    if (!name || !chart || !chartVersion) {
      return {
        success: false,
        error: 'Template name, chart, and version are required'
      };
    }

    const serviceTemplate = {
      metadata: {
        name,
        namespace
      },
      spec: {
        helm: {
          chartSpec: {
            chart,
            interval: '5m',
            reconcileStrategy: 'ChartVersion',
            sourceRef: {
              kind: 'HelmRepository',
              name: helmRepo
            },
            version: chartVersion
          }
        },
        description: description || `Service template for ${name}`,
        k8sConstraint
      }
    };

    // Use the k8s client to create the ServiceTemplate directly
    await k8sCustomObjectsClient.createNamespacedCustomObject({
      group: 'k0rdent.mirantis.com',
      version: 'v1alpha1',
      namespace,
      plural: 'servicetemplates',
      body: {
        apiVersion: 'k0rdent.mirantis.com/v1alpha1',
        kind: 'ServiceTemplate',
        ...serviceTemplate
      }
    });
    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error:
        err?.body?.message ||
        err?.message ||
        (err instanceof Error ? err.message : 'An error occurred') ||
        'Failed to create service template'
    };
  }
}
