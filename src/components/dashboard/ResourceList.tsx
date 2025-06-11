'use client';

import Link from 'next/link';
import React from 'react';

export type ResourceListProps<T> = {
  title: string;
  items: T[];
  renderItem: (item: T) => {
    id: string;
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    status?: {
      label: string;
      isPositive: boolean;
    };
    link: string;
  };
  emptyState: {
    message: string;
    action?: {
      label: string;
      link: string;
    };
  };
  viewAllLink?: string;
  maxItems?: number;
};

export default function ResourceList<T>({
  title,
  items,
  renderItem,
  emptyState,
  viewAllLink,
  maxItems = 4
}: ResourceListProps<T>) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>

      {items.length > 0 ? (
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {items.slice(0, maxItems).map((item) => {
            const { id, title, subtitle, status, link, icon } =
              renderItem(item);
            return (
              <div
                key={id}
                className="px-6 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    {icon && <div className="mr-3">{icon}</div>}
                    <div>
                      <div className="font-medium">{title}</div>
                      {subtitle && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center">
                          <span>{subtitle}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center">
                    {status && (
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium 
                        ${
                          status.isPositive
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
                        }`}
                      >
                        {status.label}
                      </span>
                    )}
                    <Link
                      href={link}
                      className="ml-3 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-8 px-6 text-center">
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {emptyState.message}
          </p>
          {emptyState.action && (
            <Link
              href={emptyState.action.link}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {emptyState.action.label}
            </Link>
          )}
        </div>
      )}

      {viewAllLink && items.length > 0 && (
        <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-right">
          <Link
            href={viewAllLink}
            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            View all
          </Link>
        </div>
      )}
    </div>
  );
}
