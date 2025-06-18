'use client';

import BackLink from '@/components/ui/BackLink';

export default function Error({
  error,
  reset
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="max-w-2xl mx-auto p-8">
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <h1 className="text-2xl font-bold text-red-800 mb-2">
          Something went wrong
        </h1>
        <p className="text-red-700 mb-4">
          {error.message ||
            'An unexpected error occurred while loading the Adopt Cluster page.'}
        </p>
        <button
          onClick={() => reset()}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Try Again
        </button>
      </div>
      <BackLink href="/clusters">Back to Clusters</BackLink>
    </div>
  );
}
