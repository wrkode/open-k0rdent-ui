import { CredentialsTable } from '@/components/credentials/CredentialsTable';
import { Credential } from '@/lib/k8s-client';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

export default async function CredentialsPage() {
  let credentials: Credential[] = [];
  let error: string | null = null;
  try {
    const credentialsResponse =
      await k8sCustomObjectsClient.listCustomObjectForAllNamespaces({
        plural: 'credentials',
        group: 'k0rdent.mirantis.com',
        version: 'v1alpha1'
      });
    credentials = (credentialsResponse.items || []) as Credential[];
  } catch (err: any) {
    error = err instanceof Error ? err.message : 'An error occurred';
  }

  return <CredentialsTable credentials={credentials} error={error} />;
}
