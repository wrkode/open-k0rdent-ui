'use client';

import {
  createServiceTemplate,
  CreateServiceTemplateState
} from '@/lib/servicetemplates/create.server';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { toast } from 'sonner';

const initialState: CreateServiceTemplateState = { success: false, error: '' };

const formReducer = async (
  _previousState: CreateServiceTemplateState,
  formData: FormData
) => {
  return await createServiceTemplate(formData);
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
    >
      {pending ? 'Creating...' : 'Create Service Template'}
    </button>
  );
}

export default function ServiceTemplateCreateForm() {
  const searchParams = useSearchParams();
  const [state, formAction] = useActionState(formReducer, initialState);
  const router = useRouter();

  // Check if this is a catalog addon
  const catalogUrl = searchParams.get('catalogUrl') || '';
  const isCatalogAddon = Boolean(catalogUrl);
  const chartName = isCatalogAddon
    ? catalogUrl.split('/apps/')[1]?.split('/')[0] || ''
    : '';

  useEffect(() => {
    if (state.success) {
      toast.success('Service template created successfully!');
      if (isCatalogAddon) {
        router.push('/addons');
      } else {
        router.push('/servicetemplates');
      }
    }
  }, [state.success, isCatalogAddon, router]);

  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    }
  }, [state.error]);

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
                defaultValue={searchParams.get('name') || ''}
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
                defaultValue={searchParams.get('description') || ''}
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
            {isCatalogAddon ? (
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
                  defaultValue={chartName}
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
                    defaultValue={searchParams.get('chart') || ''}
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
                    defaultValue={searchParams.get('helmRepo') || ''}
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
                defaultValue={searchParams.get('chartVersion') || ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder={isCatalogAddon ? 'e.g., 27.5.1' : 'e.g., 1.2.3'}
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
        {state.error && (
          <div className="mt-4 border border-red-300 bg-red-50 text-red-700 rounded p-4">
            <strong className="block mb-1">Error</strong>
            <span>{state.error}</span>
          </div>
        )}

        <div className="mt-8 flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => {
              if (isCatalogAddon) {
                router.push('/addons');
              } else {
                router.push('/servicetemplates');
              }
            }}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}
