'use server';

// eslint-disable @typescript-eslint/no-unused-vars

import {
  k8sApiExtensionsClient,
  k8sClient,
  k8sCustomObjectsClient
} from '@/lib/kubernetes.server';

// TODO: Non-functional. See #100 https://github.com/k0rdent/open-k0rdent-ui/issues/100

export async function downloadKubeconfigAction(
  clusterName: string,
  requestNamespace: string = 'kcm-system'
): Promise<{ kubeconfig: string; filename: string }> {
  throw new Error('Not implemented');

  async function getPluralName(group: string, kind: string) {
    try {
      const crdList =
        await k8sApiExtensionsClient.listCustomResourceDefinition();
      const crd = crdList.items.find(
        (item: any) =>
          item.spec.group === group && item.spec.names.kind === kind
      );
      if (!crd)
        throw new Error(`CRD not found for group: ${group}, kind: ${kind}`);
      return crd.spec.names.plural;
    } catch (err) {
      console.error('Error fetching CRD:', err);
      throw err;
    }
  }

  // Get the cluster namespace and credential name
  const cluster = await k8sCustomObjectsClient.getNamespacedCustomObject({
    group: 'k0rdent.mirantis.com',
    version: 'v1beta1',
    namespace: requestNamespace,
    plural: 'clusterdeployments',
    name: clusterName
  });

  const credentialName = cluster.spec.credential;

  const credential = await k8sCustomObjectsClient.getNamespacedCustomObject({
    group: 'k0rdent.mirantis.com',
    version: 'v1beta1',
    namespace: requestNamespace,
    plural: 'credentials',
    name: credentialName
  });

  const { kind: identityKind, name: identityName } =
    credential.spec.identityRef;

  const pluralName = await getPluralName(
    'infrastructure.cluster.x-k8s.io',
    identityKind
  );

  const identity = await k8sCustomObjectsClient.getClusterCustomObject({
    group: 'infrastructure.cluster.x-k8s.io',
    version: 'v1beta2',
    plural: pluralName,
    name: identityName
  });

  const secretRef = identity.spec.secretRef;

  const secret = await k8sClient.readNamespacedSecret({
    name: secretRef,
    namespace: requestNamespace
  });

  // Extract the kubeconfig data from the secret
  const secretData = secret.data;
  if (!secretData) {
    throw new Error(
      `Secret ${secretRef.name} not found in namespace ${secretRef.namespace}`
    );
  }

  // K8s secrets store data as base64-encoded strings in a string map
  const data = secretData as unknown as { [key: string]: string };
  let kubeconfigData = data['kubeconfig'] || data['value'];

  if (!kubeconfigData) {
    // If we can't find a recognized key, try to get first available key
    const firstKey = Object.keys(data)[0];
    kubeconfigData = firstKey ? data[firstKey] : '';
  }

  if (!kubeconfigData) {
    throw new Error('No kubeconfig data found in the secret');
  }

  return {
    kubeconfig: kubeconfigData,
    filename: `${clusterName}-kubeconfig.yaml`
  };
}
