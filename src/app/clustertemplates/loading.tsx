export default function Loading() {
  return (
    <div className="p-6 animate-pulse">
      <div className="flex justify-between items-center mb-6">
        <h1 className="h-8 w-48 bg-gray-200 rounded">
          <span className="sr-only">Loading</span>
        </h1>
        <div className="flex gap-3">
          <div className="h-10 w-40 bg-gray-200 rounded" />
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              {[...Array(7)].map((_, i) => (
                <th key={i} className="px-6 py-3">
                  <div className="h-4 w-24 bg-gray-200 rounded" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...Array(4)].map((_, rowIdx) => (
              <tr key={rowIdx} style={{ height: 81 }}>
                {[...Array(7)].map((_, colIdx) => (
                  <td key={colIdx} className="px-6 py-4 align-middle">
                    <div className="h-4 w-full bg-gray-100 rounded" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
