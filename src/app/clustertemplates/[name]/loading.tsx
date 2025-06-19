export default function Loading() {
  return (
    <div className="p-4">
      <span className="sr-only">loading page</span>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
        <div className="h-6 w-16 bg-green-100 rounded-full animate-pulse" />
        <div className="flex-1" />
        <div className="h-10 w-32 bg-blue-200 rounded animate-pulse" />
        <div className="h-10 w-36 bg-red-200 rounded animate-pulse" />
      </div>
      {/* Template Information Card */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="h-6 w-48 bg-gray-200 rounded mb-4 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="h-4 w-24 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-56 bg-gray-200 rounded mb-4 animate-pulse" />
            <div className="h-4 w-24 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-40 bg-gray-200 rounded mb-4 animate-pulse" />
            <div className="h-4 w-24 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-64 bg-gray-200 rounded animate-pulse" />
          </div>
          <div>
            <div className="h-4 w-24 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-80 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      </div>
      {/* Helm Chart Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="h-6 w-32 bg-gray-200 rounded mb-4 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="h-4 w-24 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-40 bg-gray-200 rounded mb-4 animate-pulse" />
            <div className="h-4 w-24 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-24 bg-gray-200 rounded mb-4 animate-pulse" />
            <div className="h-4 w-32 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-24 bg-gray-200 rounded animate-pulse" />
          </div>
          <div>
            <div className="h-4 w-32 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-64 bg-gray-200 rounded mb-4 animate-pulse" />
            <div className="h-4 w-32 bg-gray-100 rounded mb-2 animate-pulse" />
            <div className="h-5 w-24 bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
