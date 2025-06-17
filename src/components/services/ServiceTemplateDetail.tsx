'use client';

import BackLink from '@/components/ui/BackLink';
import Button from '@/components/ui/Button';
import DeleteModal from '@/components/ui/DeleteModal';
import { ServiceTemplate } from '@/lib/k8s-client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ServiceTemplateDetailProps {
  name: string;
}

export default function ServiceTemplateDetail({
  name
}: ServiceTemplateDetailProps) {
  const router = useRouter();
  const [template, setTemplate] = useState<ServiceTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleDeleteClick = () => {
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!template) {
      toast.error('Template not found');
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/servicetemplates/${name}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete service template');
      }

      toast.success('Service template deleted successfully');
      router.push('/servicetemplates');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An error occurred';
      toast.error(errorMessage);
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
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
        <Link
          href="/servicetemplates"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
          Back to Service Templates
        </Link>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h2 className="text-yellow-800 font-semibold">Template Not Found</h2>
        <p className="text-yellow-600">
          The requested service template could not be found.
        </p>
        <Link
          href="/servicetemplates"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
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
          <BackLink href="/servicetemplates">
            Back to Service Templates
          </BackLink>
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
          <Button
            href={`/services/create?template=${template.metadata.name}`}
            variant="primary"
          >
            Deploy Service
          </Button>
          <Button variant="danger" onClick={handleDeleteClick}>
            Delete Template
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <h2 className="text-lg font-medium dark:text-gray-100">
            Template Information
          </h2>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Name
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {template.metadata.name}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Namespace
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {template.metadata.namespace}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Created
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {new Date(
                    template.metadata.creationTimestamp
                  ).toLocaleString()}
                </p>
              </div>
              {template.spec.k8sConstraint && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    K8s Constraint
                  </h3>
                  <p className="mt-1 dark:text-gray-300">
                    {template.spec.k8sConstraint}
                  </p>
                </div>
              )}
            </div>
            <div>
              {template.status?.description && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">
                    Description
                  </h3>
                  <p className="mt-1">{template.status.description}</p>
                </div>
              )}
              {!isValidTemplate && template.status?.validationError && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">
                    Validation Error
                  </h3>
                  <p className="mt-1 text-red-600">
                    {template.status.validationError}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Helm Chart Information */}
      {template.spec?.helm?.chartSpec && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h2 className="text-lg font-medium dark:text-gray-100">
              Helm Chart
            </h2>
          </div>
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Chart
                  </h3>
                  <p className="mt-1 dark:text-gray-300">
                    {template.spec.helm.chartSpec.chart}
                  </p>
                </div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Version
                  </h3>
                  <p className="mt-1 dark:text-gray-300">
                    {template.spec.helm.chartSpec.version}
                  </p>
                </div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Reconcile Strategy
                  </h3>
                  <p className="mt-1 dark:text-gray-300">
                    {template.spec.helm.chartSpec.reconcileStrategy}
                  </p>
                </div>
              </div>
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Source Reference
                  </h3>
                  <p className="mt-1 dark:text-gray-300">
                    {template.spec.helm.chartSpec.sourceRef.kind}:{' '}
                    {template.spec.helm.chartSpec.sourceRef.name}
                  </p>
                </div>
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Interval
                  </h3>
                  <p className="mt-1 dark:text-gray-300">
                    {template.spec.helm.chartSpec.interval}
                  </p>
                </div>
                {template.status?.chartVersion && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Current Version
                    </h3>
                    <p className="mt-1 dark:text-gray-300">
                      {template.status.chartVersion}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Provider Contracts */}
      {template.status?.providerContracts &&
        Object.keys(template.status.providerContracts).length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <h2 className="text-lg font-medium dark:text-gray-100">
                Provider Contracts
              </h2>
            </div>
            <div className="px-6 py-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Provider
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Contract
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {Object.entries(template.status.providerContracts).map(
                      ([provider, contract], index) => (
                        <tr
                          key={index}
                          className="hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">
                            {provider}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {contract}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      {/* Supported Providers */}
      {template.status?.providers && template.status.providers.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h2 className="text-lg font-medium dark:text-gray-100">
              Supported Providers
            </h2>
          </div>
          <div className="px-6 py-4">
            <div className="flex flex-wrap gap-2">
              {template.status.providers.map((provider, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm"
                >
                  {provider}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <DeleteModal
          isOpen={deleteModalOpen}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          isProcessing={isDeleting}
          title="Delete Service Template"
          resourceName={template?.metadata.name || name}
          resourceType="Service Template"
          warning="This action cannot be undone. Any services using this template may be affected."
        />
      )}
    </div>
  );
}
