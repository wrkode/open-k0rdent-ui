'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

interface FormData {
  name: string;
  namespace: string;
  chart: string;
  chartVersion: string;
  helmRepo: string;
  description: string;
  k8sConstraint: string;
  isCatalogAddon: boolean;
}

function ServiceTemplateForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Check if this is a catalog addon
  const catalogUrl = searchParams.get('catalogUrl') || '';
  const isCatalogAddon = Boolean(catalogUrl);
  const chartName = isCatalogAddon
    ? catalogUrl.split('/apps/')[1]?.split('/')[0] || ''
    : '';

  const [formData, setFormData] = useState<FormData>({
    name: searchParams.get('name') || '',
    namespace: 'kcm-system',
    chart: chartName,
    chartVersion: searchParams.get('chartVersion') || '',
    helmRepo: isCatalogAddon
      ? 'k0rdent-catalog'
      : searchParams.get('helmRepo') || '',
    description: searchParams.get('description') || '',
    k8sConstraint: '>= 1.25.0',
    isCatalogAddon
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      // Validate required fields
      if (!formData.name || !formData.chart || !formData.chartVersion) {
        throw new Error('Template name, chart, and version are required');
      }

      // Create the service template resource
      const serviceTemplate = {
        kind: 'ServiceTemplate',
        metadata: {
          name: formData.name,
          namespace: formData.namespace
        },
        spec: {
          helm: {
            chartSpec: {
              chart: formData.chart,
              interval: '5m',
              reconcileStrategy: 'ChartVersion',
              sourceRef: {
                kind: 'HelmRepository',
                name: formData.helmRepo
              },
              version: formData.chartVersion
            }
          },
          description:
            formData.description || `Service template for ${formData.name}`
        }
      };

      // Submit the request to create the service template
      const response = await fetch('/api/servicetemplates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resource: serviceTemplate,
          namespace: formData.namespace
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create service template');
      }

      setSuccess('Service template created successfully!');

      // Redirect to the service templates page after a brief delay
      setTimeout(() => {
        router.push('/servicetemplates');
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    // If we came from the addons page (isCatalogAddon is true), go back there
    if (isCatalogAddon) {
      router.push('/addons');
    } else {
      router.push('/servicetemplates');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Create Service Template</h1>
        <Link
          href={isCatalogAddon ? '/addons' : '/servicetemplates'}
          className="text-blue-600 hover:underline"
        >
          &larr; Back to {isCatalogAddon ? 'Addons' : 'Service Templates'}
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <h2 className="text-green-800 font-semibold">Success</h2>
          <p className="text-green-600">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h2 className="text-lg font-medium dark:text-gray-100">
              Basic Information
            </h2>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Template Name*
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., prometheus-27-5-1"
              />
              <p className="mt-1 text-xs text-gray-500">
                A unique name for your service template, including the service
                name and version
              </p>
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="A brief description of this service template"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Helm Chart Configuration */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h2 className="text-lg font-medium dark:text-gray-100">
              Helm Chart Configuration
            </h2>
          </div>
          <div className="p-6 space-y-6">
            {formData.isCatalogAddon ? (
              // Catalog addon configuration
              <div>
                <label
                  htmlFor="chart"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Chart Name*
                </label>
                <input
                  type="text"
                  id="chart"
                  name="chart"
                  required
                  value={formData.chart}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 cursor-not-allowed"
                  readOnly
                  disabled
                />
                <p className="mt-1 text-xs text-gray-500">
                  The Helm chart name from the k0rdent catalog
                </p>
              </div>
            ) : (
              // Custom Helm chart configuration
              <>
                <div>
                  <label
                    htmlFor="chart"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Chart Name*
                  </label>
                  <input
                    type="text"
                    id="chart"
                    name="chart"
                    required
                    value={formData.chart}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., prometheus"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    The name of the Helm chart to install
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="helmRepo"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Helm Repository*
                  </label>
                  <input
                    type="text"
                    id="helmRepo"
                    name="helmRepo"
                    required
                    value={formData.helmRepo}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., prometheus-community"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    The name of the Helm repository where the chart is stored
                  </p>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="chartVersion"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Chart Version*
              </label>
              <input
                type="text"
                id="chartVersion"
                name="chartVersion"
                required
                value={formData.chartVersion}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder={
                  formData.isCatalogAddon ? 'e.g., 27.5.1' : 'e.g., 1.2.3'
                }
              />
              <p className="mt-1 text-xs text-gray-500">
                The version of the Helm chart to use
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-md">
              <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">
                Template Information
              </h3>
              <div className="mt-2 text-sm text-blue-700 dark:text-blue-200">
                <p>
                  This template will create a service that can be deployed to
                  your clusters.
                </p>
                <p className="mt-2">
                  After creating the template, you can verify it with:
                </p>
                <pre className="mt-2 p-2 bg-gray-100 dark:bg-gray-800 rounded text-sm">
                  kubectl get servicetemplates -A
                </pre>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end space-x-4">
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Creating...' : 'Create Service Template'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CreateServiceTemplatePage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <ServiceTemplateForm />
    </Suspense>
  );
}
