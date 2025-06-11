'use client';

import { ReactNode } from 'react';

export type StatTileProps = {
  title: string;
  value: string | number;
  valueColor?: string;
  icon?: ReactNode;
};

export default function StatTile({
  title,
  value,
  valueColor,
  icon
}: StatTileProps) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300">
          {title}
        </h3>
        {icon && <div className="text-gray-400 dark:text-gray-500">{icon}</div>}
      </div>
      <p className={`text-2xl font-bold ${valueColor || 'dark:text-white'}`}>
        {value}
      </p>
    </div>
  );
}

export type ResourceLinkProps = {
  href: string;
  icon: ReactNode;
  label: string;
};

export function ResourceLink({ href, icon, label }: ResourceLinkProps) {
  return (
    <a
      href={href}
      className="flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="mr-2">{icon}</span>
      {label}
    </a>
  );
}

export function ResourceLinks({ links }: { links: ResourceLinkProps[] }) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-300 mb-2">
        Resources
      </h3>
      <div className="text-sm space-y-1">
        {links.map((link, index) => (
          <ResourceLink key={index} {...link} />
        ))}
      </div>
    </div>
  );
}
