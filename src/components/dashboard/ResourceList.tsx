'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';

export type ResourceListProps<T> = {
  title: string;
  items: T[];
  renderItem: (item: T) => {
    id: string;
    title: string;
    subtitle?: string;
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
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      
      {items.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {items.slice(0, maxItems).map((item) => {
            const { id, title, subtitle, status, link } = renderItem(item);
            return (
              <div key={id} className="px-6 py-3 hover:bg-gray-50 transition">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">{title}</div>
                    {subtitle && (
                      <div className="text-xs text-gray-500 mt-1 flex items-center">
                        <span>{subtitle}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center">
                    {status && (
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium 
                        ${status.isPositive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'}`}
                      >
                        {status.label}
                      </span>
                    )}
                    <Link 
                      href={link}
                      className="ml-3 text-sm text-blue-600 hover:text-blue-800"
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
        <div className="px-6 py-8 text-center">
          <p className="text-gray-500">{emptyState.message}</p>
          {emptyState.action && (
            <Link href={emptyState.action.link} className="mt-2 inline-block text-blue-600 hover:text-blue-800">
              {emptyState.action.label}
            </Link>
          )}
        </div>
      )}
      
      {viewAllLink && items.length > 0 && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-center">
          <Link href={viewAllLink} className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            View all {items.length} {title.toLowerCase()}
          </Link>
        </div>
      )}
    </div>
  );
} 