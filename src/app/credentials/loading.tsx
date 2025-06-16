export default function Loading() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Filters skeleton */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row gap-4 md:items-center">
          <div className="md:flex-1">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="min-w-[200px]">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
        {/* Table skeleton */}
        <div className="px-6 py-4">
          <div className="flex flex-col gap-2">
            {/* Table header */}
            <div className="flex gap-4 mb-2">
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
            </div>
            {/* Table rows */}
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex gap-4 mb-2">
                <div className="h-6 w-32 bg-gray-100 rounded animate-pulse" />
                <div className="h-6 w-32 bg-gray-100 rounded animate-pulse" />
                <div className="h-6 w-32 bg-gray-100 rounded animate-pulse" />
                <div className="h-6 w-32 bg-gray-100 rounded animate-pulse" />
                <div className="h-6 w-32 bg-gray-100 rounded animate-pulse" />
                <div className="h-6 w-32 bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4">
        <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse mb-2" />
        <div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse" />
      </div>
    </div>
  );
}
