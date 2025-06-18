import ServiceTemplateDetail from '@/components/servicetemplates/ServiceTemplateDetail';
import { Suspense, use } from 'react';

interface PageProps {
  params: Promise<{ name: string }>;
}

export default function ServiceTemplateDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);

  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <ServiceTemplateDetail name={resolvedParams.name} />
    </Suspense>
  );
}
