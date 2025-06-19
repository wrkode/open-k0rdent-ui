export default function Loading() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-6 w-32 bg-gray-100 rounded animate-pulse" />
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="h-6 w-40 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div>
              <div className="h-5 w-32 bg-gray-200 rounded mb-2 animate-pulse" />
              <div className="h-10 w-full bg-gray-100 rounded animate-pulse" />
            </div>
            <div>
              <div className="h-5 w-24 bg-gray-200 rounded mb-2 animate-pulse" />
              <div className="h-10 w-full bg-gray-100 rounded animate-pulse" />
              <div className="h-4 w-64 bg-gray-100 rounded mt-2 animate-pulse" />
            </div>
            <div>
              <div className="h-5 w-36 bg-gray-200 rounded mb-2 animate-pulse" />
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg border border-gray-200 animate-pulse"
                  >
                    <div className="h-8 w-8 bg-gray-200 rounded-full" />
                    <div className="flex-1">
                      <div className="h-4 w-24 bg-gray-200 rounded mb-1" />
                      <div className="h-3 w-32 bg-gray-100 rounded" />
                    </div>
                    <div className="h-6 w-6 bg-gray-100 rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
