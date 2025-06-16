export default function ServiceTemplatesLoading() {
  // Number of columns in the table (Name, Status, Chart, Version, Description, Actions)
  const columns = [
    'Name',
    'Status',
    'Chart',
    'Version',
    'Description',
    'Actions'
  ];
  return (
    <div className="p-6" role="status" aria-busy="true">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="h-7 w-52 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        </div>
        <div className="flex gap-3">
          <div className="h-10 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        </div>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {[...Array(4)].map((_, rowIdx) => (
              <tr key={rowIdx} style={{ height: 80 }}>
                {columns.map((_, colIdx) => (
                  <td key={colIdx} className="px-6 py-4 h-20 align-middle">
                    <div className="h-5 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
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
