import ClusterDetail from '@/components/clusters/ClusterDetail';
import { Suspense, use } from 'react';

export default function ClusterDetailPage({
  params
}: {
  params: Promise<{ name: string }>;
}) {
  const resolvedParams = use(params);

  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <ClusterDetail name={resolvedParams.name} />
    </Suspense>
  );
}
