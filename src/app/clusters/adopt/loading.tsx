export default function Loading() {
  return (
    <div className="max-w-4xl mx-auto p-6 animate-pulse">
      <div className="sr-only">Loading...</div>
      <div className="flex items-center justify-between mb-6">
        <div className="h-8 w-1/3 bg-gray-200 rounded" />
        <div className="h-6 w-24 bg-gray-200 rounded" />
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="h-6 w-1/4 bg-gray-200 rounded" />
        </div>
        <form className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div className="h-16 bg-gray-100 rounded" />
            <div className="h-16 bg-gray-100 rounded" />
            <div className="h-16 bg-gray-100 rounded" />
            <div className="h-16 bg-gray-100 rounded" />
          </div>
          <div className="border-t border-gray-200 pt-6">
            <div className="h-6 w-1/3 bg-gray-200 rounded mb-4" />
            <div className="space-y-4">
              <div className="h-10 bg-gray-100 rounded" />
              <div className="h-24 bg-gray-100 rounded" />
            </div>
          </div>
          <div className="border-t border-gray-200 pt-6">
            <div className="h-6 w-1/3 bg-gray-200 rounded mb-4" />
            <div className="space-y-3">
              <div className="h-10 bg-gray-100 rounded" />
              <div className="h-10 bg-gray-100 rounded" />
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <div className="h-10 w-24 bg-gray-200 rounded" />
            <div className="h-10 w-32 bg-gray-200 rounded" />
          </div>
        </form>
      </div>
    </div>
  );
}
