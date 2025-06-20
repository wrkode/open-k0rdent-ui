'use server';

import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';
import { revalidatePath } from 'next/cache';

export type CreateClusterState = {
  success: boolean;
  error?: string;
};

export async function createCluster(
  formData: FormData
): Promise<CreateClusterState> {
  try {
    // Get form data as an object and ensure string values
    const rawData = Object.fromEntries(formData.entries());
    const data = {
      name: String(rawData.name || ''),
      namespace: String(rawData.namespace || 'kcm-system'),
      templateName: String(rawData.templateName || ''),
      credentialName: String(rawData.credentialName || ''),
      config: String(rawData.config || '{}'),
      kubeconfigContent: String(rawData.kubeconfigContent || '')
    };

    // Parse the config JSON string
    const config = JSON.parse(data.config);

    // Validate required fields
    if (!data.name || !data.templateName || !data.credentialName) {
      return {
        success: false,
        error: 'Name, template, and credential are required'
      };
    }

    // Create cluster deployment resource
    const clusterDeployment = {
      apiVersion: 'k0rdent.mirantis.com/v1beta1',
      kind: 'ClusterDeployment',
      metadata: {
        name: data.name,
        namespace: data.namespace
      },
      spec: {
        template: data.templateName,
        credential: data.credentialName,
        propagateCredentials: true,
        config: {
          ...config,
          // If kubeconfig is provided (for adopted clusters), encode it in base64
          ...(data.kubeconfigContent && {
            kubeconfig: Buffer.from(data.kubeconfigContent).toString('base64')
          })
        }
      }
    };

    // Create the cluster deployment using the k8s client
    await k8sCustomObjectsClient.createNamespacedCustomObject({
      group: 'k0rdent.mirantis.com',
      version: 'v1beta1',
      namespace: data.namespace,
      plural: 'clusterdeployments',
      body: clusterDeployment
    });

    // Revalidate the clusters page
    revalidatePath('/clusters');

    return { success: true };
  } catch (err: any) {
    console.error('Error creating cluster:', err);
    return {
      success: false,
      error: err?.body?.message || err?.message || 'Failed to create cluster'
    };
  }
}
