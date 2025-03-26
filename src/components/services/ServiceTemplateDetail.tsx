'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ServiceTemplate } from '@/lib/k8s-client';

interface ServiceTemplateDetailProps {
  name: string;
}

export default function ServiceTemplateDetail({ name }: ServiceTemplateDetailProps) {
  const router = useRouter();
  const [template, setTemplate] = useState<ServiceTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTemplateDetails = async () => {
      try {
        const response = await fetch(`/api/servicetemplates/${name}`);
        if (!response.ok) {
          throw new Error('Failed to fetch service template details');
        }
        const data = await response.json();
        setTemplate(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchTemplateDetails();
  }, [name]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this service template? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/servicetemplates/${name}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete service template');
      }

      alert('Service template deleted successfully');
      router.push('/servicetemplates');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h2 className="text-red-800 font-semibold">Error</h2>
        <p className="text-red-600">{error}</p>
        <Link href="/servicetemplates" className="text-blue-600 hover:underline mt-4 inline-block">
          Back to Service Templates
        </Link>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h2 className="text-yellow-800 font-semibold">Template Not Found</h2>
        <p className="text-yellow-600">The requested service template could not be found.</p>
        <Link href="/servicetemplates" className="text-blue-600 hover:underline mt-4 inline-block">
          Back to Service Templates
        </Link>
      </div>
    );
  }

  const isValidTemplate = template.status?.valid ?? false;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link href="/servicetemplates" className="text-blue-600 hover:underline">
            &larr; Back to Service Templates
          </Link>
          <h1 className="text-2xl font-bold">{template.metadata.name}</h1>
          {isValidTemplate ? (
            <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-800">
              Valid
            </span>
          ) : (
            <span className="px-3 py-1 text-sm rounded-full bg-red-100 text-red-800">
              Invalid
            </span>
          )}
        </div>
        <div className="flex space-x-3">
          <Link
            href={`/create/service?template=${template.metadata.name}`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Deploy Service
          </Link>
          <button
            onClick={handleDelete}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Delete Template
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Template Information</h2>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Name</h3>
                <p className="mt-1">{template.metadata.name}</p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Namespace</h3>
                <p className="mt-1">{template.metadata.namespace}</p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Created</h3>
                <p className="mt-1">{new Date(template.metadata.creationTimestamp).toLocaleString()}</p>
              </div>
              {template.spec.k8sConstraint && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">K8s Constraint</h3>
                  <p className="mt-1">{template.spec.k8sConstraint}</p>
                </div>
              )}
            </div>
            <div>
              {template.status?.description && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Description</h3>
                  <p className="mt-1">{template.status.description}</p>
                </div>
              )}
              {!isValidTemplate && template.status?.validationError && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Validation Error</h3>
                  <p className="mt-1 text-red-600">{template.status.validationError}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Helm Chart Information */}
      {template.spec?.helm?.chartSpec && (
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-medium">Helm Chart</h2>
          </div>
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Chart</h3>
                  <p className="mt-1">{template.spec.helm.chartSpec.chart}</p>
                </div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Version</h3>
                  <p className="mt-1">{template.spec.helm.chartSpec.version}</p>
                </div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Reconcile Strategy</h3>
                  <p className="mt-1">{template.spec.helm.chartSpec.reconcileStrategy}</p>
                </div>
              </div>
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Source Reference</h3>
                  <p className="mt-1">
                    {template.spec.helm.chartSpec.sourceRef.kind}: {template.spec.helm.chartSpec.sourceRef.name}
                  </p>
                </div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">Interval</h3>
                  <p className="mt-1">{template.spec.helm.chartSpec.interval}</p>
                </div>
                {template.status?.chartVersion && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-500">Current Version</h3>
                    <p className="mt-1">{template.status.chartVersion}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Provider Contracts */}
      {template.status?.providerContracts && Object.keys(template.status.providerContracts).length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-medium">Provider Contracts</h2>
          </div>
          <div className="px-6 py-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Provider</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contract</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {Object.entries(template.status.providerContracts).map(([provider, contract], index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{provider}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contract}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Supported Providers */}
      {template.status?.providers && template.status.providers.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-medium">Supported Providers</h2>
          </div>
          <div className="px-6 py-4">
            <div className="flex flex-wrap gap-2">
              {template.status.providers.map((provider, index) => (
                <span key={index} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                  {provider}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 