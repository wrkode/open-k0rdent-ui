export default function Loading() {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="flex gap-3">
          <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        {/* Filters */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row gap-4 md:items-center">
          <div className="md:flex-1">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="min-w-[200px]">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
        {/* Category filters */}
        <div className="px-6 border-b border-gray-200 bg-gray-50 h-[48px] flex items-center"></div>
        {/* Table skeleton */}
        <div className="p-0">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Addon
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Version
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categories
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[...Array(6)].map((_, i) => (
                <tr key={i}>
                  {/* Addon cell: icon, title, support type */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
                      <div>
                        <div className="h-4 w-24 bg-gray-200 rounded mb-2 animate-pulse" />
                        <div className="h-3 w-16 bg-gray-100 rounded animate-pulse" />
                      </div>
                    </div>
                  </td>
                  {/* Version cell */}
                  <td className="px-6 py-4">
                    <div className="h-6 w-12 bg-gray-200 rounded-full animate-pulse" />
                  </td>
                  {/* Description cell */}
                  <td className="px-6 py-4">
                    <div className="h-4 w-48 bg-gray-200 rounded mb-2 animate-pulse" />
                    <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
                  </td>
                  {/* Categories cell */}
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {[...Array(2 + (i % 3))].map((_, j) => (
                        <div
                          key={j}
                          className="h-6 w-20 bg-blue-100 rounded-full animate-pulse"
                        />
                      ))}
                    </div>
                  </td>
                  {/* Actions cell */}
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <div className="h-8 w-8 bg-gray-200 rounded-full animate-pulse" />
                      <div className="h-8 w-8 bg-gray-200 rounded-full animate-pulse" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
