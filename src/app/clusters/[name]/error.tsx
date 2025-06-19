'use client';

export default function ClusterDetailErrorPage({
  error,
  reset
}: {
  error: Error;
  reset: () => void;
}) {
  console.error(error);

  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh]">
      <h1 className="text-2xl font-bold mb-4 text-red-700">
        Something went wrong
      </h1>
      <p className="mb-4 text-gray-700">
        {error.message ||
          'An unexpected error occurred while loading the cluster details.'}
      </p>
      <button
        onClick={() => reset()}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
      >
        Retry
      </button>
    </div>
  );
}
