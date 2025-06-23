'use server';

import { ClusterDeployment } from '@/lib/k8s-client';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

export async function downloadClusterYamlAction(
  clusterName: string
): Promise<ClusterDeployment> {
  try {
    const cluster = await k8sCustomObjectsClient.getNamespacedCustomObject({
      group: 'k0rdent.mirantis.com',
      version: 'v1alpha1',
      namespace: 'kcm-system',
      plural: 'clusterdeployments',
      name: clusterName
    });

    return cluster as ClusterDeployment;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Failed to download cluster YAML for cluster "${clusterName}": ${message}`
    );
  }
}
