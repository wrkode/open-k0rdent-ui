'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface FormData {
  name: string;
  namespace: string;
  chart: string;
  chartVersion: string;
  helmRepo: string;
  description: string;
  k8sConstraint: string;
}

export default function CreateServiceTemplatePage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    namespace: 'kcm-system',
    chart: '',
    chartVersion: '1.0.0',
    helmRepo: 'catalog-core',
    description: '',
    k8sConstraint: '>= 1.25.0'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const chartOptions = [
    { value: 'cert-manager', label: 'Certificate Manager' },
    { value: 'ingress-nginx', label: 'Ingress NGINX' },
    { value: 'velero', label: 'Velero Backup' },
    { value: 'external-secrets', label: 'External Secrets' },
    { value: 'kyverno', label: 'Kyverno' },
    { value: 'dex', label: 'Dex Identity Provider' }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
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
      if (!formData.name || !formData.chart) {
        throw new Error('Template name and chart are required');
      }

      // Create the service template resource
      const resource = {
        apiVersion: 'k0rdent.mirantis.com/v1alpha1',
        kind: 'ServiceTemplate',
        metadata: {
          name: formData.name,
          namespace: formData.namespace,
          annotations: {
            'k0rdent.mirantis.com/description': formData.description
          }
        },
        spec: {
          helm: {
            chartSpec: {
              chart: formData.chart,
              version: formData.chartVersion,
              sourceRef: {
                kind: 'HelmRepository',
                name: formData.helmRepo
              },
              interval: '10m0s',
              reconcileStrategy: 'ChartVersion'
            }
          },
          k8sConstraint: formData.k8sConstraint
        }
      };

      console.log('Creating service template with:', JSON.stringify(resource, null, 2));

      // Submit the request to create the service template
      const response = await fetch('/api/servicetemplates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ resource, namespace: formData.namespace })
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

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Create Service Template</h1>
        <Link href="/servicetemplates" className="text-blue-600 hover:underline">
          &larr; Back to Service Templates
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
            <h2 className="text-lg font-medium dark:text-gray-100">Basic Information</h2>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                placeholder="e.g., cert-manager-1-12-0"
              />
              <p className="mt-1 text-xs text-gray-500">
                A unique name for your service template, preferably including the service name and version
              </p>
            </div>

            <div>
              <label htmlFor="namespace" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Namespace
              </label>
              <input
                type="text"
                id="namespace"
                name="namespace"
                required
                value={formData.namespace}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                The namespace where the service template will be created (typically kcm-system)
              </p>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
              <p className="mt-1 text-xs text-gray-500">
                A description helps users understand what this service template provides
              </p>
            </div>
          </div>
        </div>

        {/* Helm Chart Configuration */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h2 className="text-lg font-medium dark:text-gray-100">Helm Chart Configuration</h2>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <label htmlFor="chart" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Helm Chart*
              </label>
              <select
                id="chart"
                name="chart"
                required
                value={formData.chart}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a chart</option>
                {chartOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                The Helm chart that defines this service
              </p>
            </div>

            <div>
              <label htmlFor="chartVersion" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Chart Version*
              </label>
              <input
                type="text"
                id="chartVersion"
                name="chartVersion"
                required
                value={formData.chartVersion}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                placeholder="e.g., 1.2.3"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                The specific version of the Helm chart to use
              </p>
            </div>

            <div>
              <label htmlFor="helmRepo" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Helm Repository*
              </label>
              <input
                type="text"
                id="helmRepo"
                name="helmRepo"
                required
                value={formData.helmRepo}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                The Helm repository where the chart is stored
              </p>
            </div>

            <div>
              <label htmlFor="k8sConstraint" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Kubernetes Version Constraint
              </label>
              <input
                type="text"
                id="k8sConstraint"
                name="k8sConstraint"
                value={formData.k8sConstraint}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
                placeholder="e.g., >= 1.25.0"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                SemVer format specifying which Kubernetes versions are compatible with this service
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-md">
              <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">Template Information</h3>
              <div className="mt-2 text-sm text-blue-700 dark:text-blue-200">
                <p>
                  This template will create a service that can be deployed to multiple clusters via a MultiClusterService.
                </p>
                <p className="mt-2">
                  After the template is created, you can include it in a MultiClusterService to install it on matching clusters.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end space-x-4">
          <Link
            href="/servicetemplates"
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Create Service Template
          </button>
        </div>
      </form>
    </div>
  );
} 