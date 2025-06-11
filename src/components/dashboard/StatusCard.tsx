'use client';

import Link from 'next/link';
import { ReactNode } from 'react';

export type StatusCardProps = {
  title: string;
  borderColor: string;
  viewAllLink: string;
  viewAllColor: string;
  children: ReactNode;
};

export default function StatusCard({
  title,
  borderColor,
  viewAllLink,
  viewAllColor,
  children
}: StatusCardProps) {
  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg shadow p-6 border-t-4 ${borderColor} flex flex-col h-full`}
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Link
          href={viewAllLink}
          className={`${viewAllColor} hover:opacity-80 text-sm`}
        >
          View All →
        </Link>
      </div>
      <div className="flex-grow flex flex-col">{children}</div>
    </div>
  );
}

// Helper component for statistics display in a status card
export function StatDisplay({
  value,
  label,
  color
}: {
  value: number;
  label: string;
  color: string;
}) {
  return (
    <div className="text-center">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-gray-500 dark:text-gray-400">{label}</div>
    </div>
  );
}

// Helper component for the item list in a status card
export function ItemList<T>({
  items,
  emptyMessage,
  renderItem,
  viewLinkColor
}: {
  items: T[];
  emptyMessage: string;
  renderItem: (item: T) => { name: string; link: string };
  viewLinkColor: string;
}) {
  if (items.length === 0) {
    return (
      <div className="text-center py-2 text-sm text-gray-500 dark:text-gray-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {items.slice(0, 2).map((item) => {
        const { name, link } = renderItem(item);
        return (
          <div
            key={name}
            className="bg-gray-50 dark:bg-gray-700 rounded p-2 flex justify-between items-center"
          >
            <div className="text-sm truncate max-w-[180px]">{name}</div>
            <Link
              href={link}
              className={`text-xs ${viewLinkColor} hover:opacity-80`}
            >
              View
            </Link>
          </div>
        );
      })}
    </div>
  );
}

// Helper component for the action button at the bottom of a status card
export function ActionButton({
  label,
  link,
  bgColor,
  textColor
}: {
  label: string;
  link: string;
  bgColor: string;
  textColor: string;
}) {
  return (
    <div className="mt-auto pt-4">
      <Link
        href={link}
        className={`block w-full text-center py-2 ${bgColor} ${textColor} rounded hover:opacity-90 text-sm font-medium transition dark:bg-gray-700 dark:text-gray-100`}
      >
        {label}
      </Link>
    </div>
  );
}
