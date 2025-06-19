import { ClusterTemplateDetail } from '@/components/clustertemplates/ClusterTemplateDetail';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ClusterTemplateDetailPage({ params }: PageProps) {
  const resolvedParams = await params;

  const clusterTemplate =
    await k8sCustomObjectsClient.getNamespacedCustomObject({
      group: 'k0rdent.mirantis.com',
      version: 'v1alpha1',
      namespace: 'kcm-system',
      plural: 'clustertemplates',
      name: resolvedParams.name
    });

  return <ClusterTemplateDetail clusterTemplate={clusterTemplate} />;
}
