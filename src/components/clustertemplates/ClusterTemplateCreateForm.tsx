'use client';

import {
  createClusterTemplate,
  CreateClusterTemplateState
} from '@/lib/clustertemplates/create.server';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { toast } from 'sonner';

const initialState: CreateClusterTemplateState = { success: false, error: '' };

const formReducer = async (
  _previousState: CreateClusterTemplateState,
  formData: FormData
) => {
  return await createClusterTemplate(formData);
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
    >
      {pending ? 'Creating...' : 'Create Cluster Template'}
    </button>
  );
}

const providers = [
  { value: 'aws', label: 'AWS' },
  { value: 'azure', label: 'Azure' },
  { value: 'vsphere', label: 'VMware vSphere' },
  { value: 'openstack', label: 'OpenStack' }
];

const chartOptions = [
  { value: 'aws-cluster', label: 'AWS Cluster', provider: 'aws' },
  { value: 'azure-cluster', label: 'Azure Cluster', provider: 'azure' },
  { value: 'vsphere-cluster', label: 'vSphere Cluster', provider: 'vsphere' },
  {
    value: 'openstack-cluster',
    label: 'OpenStack Cluster',
    provider: 'openstack'
  }
];

export default function ClusterTemplateCreateForm() {
  const router = useRouter();
  const [state, formAction] = useActionState(formReducer, initialState);

  // Handle redirect and toast on success
  useEffect(() => {
    if (state.success) {
      toast.success('Cluster template created successfully!');
      setTimeout(() => {
        router.push('/clustertemplates');
      }, 1500);
    }
  }, [state.success]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Create Cluster Template</h1>
        <Link
          href="/clustertemplates"
          className="text-blue-600 hover:underline"
        >
          &larr; Back to Cluster Templates
        </Link>
      </div>

      <form action={formAction} className="space-y-8">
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
                defaultValue=""
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., aws-cluster-1-26"
              />
              <p className="mt-1 text-xs text-gray-500">
                Use a descriptive name that includes provider and version, e.g.,
                aws-cluster-1-26
              </p>
            </div>

            <div>
              <label
                htmlFor="namespace"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Namespace
              </label>
              <input
                type="text"
                id="namespace"
                name="namespace"
                defaultValue="kcm-system"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                The namespace where the template will be created (typically
                kcm-system)
              </p>
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                defaultValue=""
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe the purpose of this template"
              />
              <p className="mt-1 text-xs text-gray-500">
                A description helps users understand what this template is for
              </p>
            </div>

            <div>
              <label
                htmlFor="provider"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Provider*
              </label>
              <select
                id="provider"
                name="provider"
                required
                defaultValue="aws"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                {providers.map((provider) => (
                  <option key={provider.value} value={provider.value}>
                    {provider.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                The cloud or infrastructure provider for this cluster template
              </p>
            </div>
          </div>
        </div>

        {/* Helm Chart Information */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-medium">Helm Chart Information</h2>
          </div>
          <div className="p-6 space-y-6">
            <div>
              <label
                htmlFor="chart"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Chart*
              </label>
              <select
                id="chart"
                name="chart"
                required
                defaultValue=""
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a chart</option>
                {chartOptions.map((chart) => (
                  <option key={chart.value} value={chart.value}>
                    {chart.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                The Helm chart that will be used for this template
              </p>
            </div>

            <div>
              <label
                htmlFor="chartVersion"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Chart Version
              </label>
              <input
                type="text"
                id="chartVersion"
                name="chartVersion"
                defaultValue="1.0.0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 1.0.0"
              />
              <p className="mt-1 text-xs text-gray-500">
                The version of the Helm chart to use
              </p>
            </div>

            <div>
              <label
                htmlFor="helmRepo"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Helm Repository
              </label>
              <input
                type="text"
                id="helmRepo"
                name="helmRepo"
                defaultValue="k0rdent-charts"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                The Helm repository where the chart is located
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-md">
              <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">
                Template Information
              </h3>
              <div className="mt-2 text-sm text-blue-700 dark:text-blue-200">
                <p>
                  The template will be created with the specified Helm chart.
                  Once created, you can use it to deploy Kubernetes clusters
                  using the selected provider.
                </p>
                <p className="mt-2">
                  After the template is created, the controller will validate it
                  and populate additional metadata.
                </p>
              </div>
            </div>
          </div>
        </div>

        {state.error && (
          <div className="mt-4 border border-red-300 bg-red-50 text-red-700 rounded p-4">
            <strong className="block mb-1">Error</strong>
            <span>{state.error}</span>
          </div>
        )}

        <div className="flex justify-end space-x-4 mt-8">
          <Link
            href="/clustertemplates"
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Cancel
          </Link>
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}
