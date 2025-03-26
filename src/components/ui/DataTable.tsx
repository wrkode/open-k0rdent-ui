'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';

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
  className = '',
}: DataTableProps<T>) {
  if (data.length === 0 && emptyState) {
    return (
      <div className="bg-white rounded-lg shadow p-6 text-center">
        <h2 className="text-lg font-medium text-gray-900 mb-2">{emptyState.title}</h2>
        <p className="text-gray-600 mb-4">
          {emptyState.description}
        </p>
        <Link
          href={emptyState.actionLink}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          {emptyState.actionText}
        </Link>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow overflow-hidden ${className}`}>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th 
                key={column.key}
                scope="col" 
                className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${column.className || ''}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((item) => (
            <tr key={keyExtractor(item)} className="hover:bg-gray-50">
              {columns.map((column) => (
                <td key={`${keyExtractor(item)}-${column.key}`} className={`px-6 py-4 ${column.className || ''}`}>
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