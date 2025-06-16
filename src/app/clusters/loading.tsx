export default function Loading() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Clusters</h1>
      <div className="flex justify-between items-center mb-6">
        <div className="space-x-3 flex items-center">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-10 w-32 bg-gray-200 rounded animate-pulse"
            />
          ))}
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row gap-4 md:items-center">
          <div className="md:flex-1">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="min-w-[200px]">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                {[
                  'Name',
                  'Provider',
                  'Template',
                  'Labels',
                  'K8s Version',
                  'Status',
                  'Created',
                  'Actions'
                ].map((col) => (
                  <th
                    key={col}
                    className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(8)].map((_, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="h-6 bg-gray-200 rounded animate-pulse w-full" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
