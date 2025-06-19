'use client';

export default function ServiceTemplateDetailError({
  error,
  reset
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="p-6">
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-xl mx-auto mt-20 text-center">
        <h2 className="sr-only">Error loading service template details</h2>
        <h2 className="text-red-800 font-semibold text-xl mb-2">
          Failed to load Service Template
        </h2>
        <p className="text-red-600 mb-4">{error.message}</p>
        <p className="text-gray-700 dark:text-gray-300 mb-6">
          Please try reloading the page. If the problem persists, please contact
          support.
        </p>
        <button
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          onClick={reset}
        >
          Reload Page
        </button>
      </div>
    </div>
  );
}
