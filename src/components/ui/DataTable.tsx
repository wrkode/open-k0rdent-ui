'use client';

import { Plus } from 'lucide-react';
import { ReactNode } from 'react';
import Button from './Button';

export type Column<T> = {
  header: string;
  key: string;
  cell: (item: T) => ReactNode;
  className?: string;
};

export type DataTableProps<T> = {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  emptyState?: {
    title: string;
    description: string;
    actionLink: string;
    actionText: string;
  };
  className?: string;
};

export default function DataTable<T>({
  data,
  columns,
  keyExtractor,
  emptyState,
  className = ''
}: DataTableProps<T>) {
  if (data.length === 0 && emptyState) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 text-center">
        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          {emptyState.title}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {emptyState.description}
        </p>
        <Button
          variant="primary"
          href={emptyState.actionLink}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          {emptyState.actionText}
        </Button>
      </div>
    );
  }

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden ${className}`}
    >
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider ${column.className || ''}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {data.map((item) => (
            <tr
              key={keyExtractor(item)}
              className="hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              {columns.map((column) => (
                <td
                  key={`${keyExtractor(item)}-${column.key}`}
                  className={`px-6 py-4 ${column.className || ''}`}
                >
                  {column.cell(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
