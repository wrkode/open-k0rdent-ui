'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

type FormData = {
  name: string;
  namespace: string;
  spec: string;
};

export default function CreateResource() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<FormData>({
    defaultValues: {
      namespace: 'default',
      spec: '{}'
    }
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Parse the spec JSON
      let spec;
      try {
        /* eslint-disable @typescript-eslint/no-unused-vars */
        spec = JSON.parse(data.spec);
      } catch (error) {
        /* eslint-enable @typescript-eslint/no-unused-vars */
        throw new Error('Invalid JSON in spec field');
      }

      // Create the resource object
      const resource = {
        kind: 'ClusterDeployment',
        metadata: {
          name: data.name,
          namespace: data.namespace
        },
        spec: JSON.parse(data.spec)
      };

      // Send the request to create the resource
      const response = await fetch('/api/clusters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ resource, namespace: data.namespace })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create resource');
      }

      // Redirect to the clusters list
      router.push('/clusters');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center mb-6">
        <Link href="/clusters" className="text-blue-600 hover:underline mr-4">
          &larr; Back to Clusters
        </Link>
        <h1 className="text-2xl font-bold">Create New Cluster</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700"
          >
            Name
          </label>
          <input
            type="text"
            id="name"
            {...register('name', { required: 'Name is required' })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="namespace"
            className="block text-sm font-medium text-gray-700"
          >
            Namespace
          </label>
          <input
            type="text"
            id="namespace"
            {...register('namespace', { required: 'Namespace is required' })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
          {errors.namespace && (
            <p className="mt-1 text-sm text-red-600">
              {errors.namespace.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="spec"
            className="block text-sm font-medium text-gray-700"
          >
            Spec (JSON)
          </label>
          <textarea
            id="spec"
            rows={10}
            {...register('spec', {
              required: 'Spec is required',
              validate: (value) => {
                try {
                  JSON.parse(value);
                  return true;
                } catch {
                  return 'Must be valid JSON';
                }
              }
            })}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 font-mono"
          />
          {errors.spec && (
            <p className="mt-1 text-sm text-red-600">{errors.spec.message}</p>
          )}
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Creating...' : 'Create Cluster'}
          </button>
        </div>
      </form>
    </div>
  );
}
