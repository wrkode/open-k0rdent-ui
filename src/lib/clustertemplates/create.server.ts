'use server';

import { k8sCustomObjectsClient } from '../kubernetes.server';

export type CreateClusterTemplateState = {
  success?: boolean;
  error?: string;
};

export async function createClusterTemplate(
  formData: FormData
): Promise<CreateClusterTemplateState> {
  try {
    const name = formData.get('name')?.toString().trim() || '';
    const namespace =
      formData.get('namespace')?.toString().trim() || 'kcm-system';
    const chart = formData.get('chart')?.toString().trim() || '';
    const chartVersion = formData.get('chartVersion')?.toString().trim() || '';
    const helmRepo =
      formData.get('helmRepo')?.toString().trim() || 'k0rdent-charts';
    const description = formData.get('description')?.toString().trim() || '';
    const provider = formData.get('provider')?.toString().trim() || '';

    if (!name || !chart) {
      return {
        success: false,
        error: 'Template name and chart are required'
      };
    }

    const clusterTemplate = {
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
        description: description || `Template for ${provider} clusters`
      }
    };

    // Use the k8s client to create the ClusterTemplate directly
    await k8sCustomObjectsClient.createNamespacedCustomObject({
      group: 'k0rdent.mirantis.com',
      version: 'v1alpha1',
      namespace,
      plural: 'clustertemplates',
      body: {
        apiVersion: 'k0rdent.mirantis.com/v1alpha1',
        kind: 'ClusterTemplate',
        ...clusterTemplate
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
        'Failed to create cluster template'
    };
  }
}
