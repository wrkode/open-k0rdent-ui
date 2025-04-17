'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';

export type ActionCardProps = {
  title: string;
  icon: ReactNode;
  href: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  textColor: string;
};

export default function ActionCard({
  title,
  icon,
  href,
  gradientFrom,
  gradientTo,
  borderColor,
  textColor
}: ActionCardProps) {
  return (
    <Link
      href={href}
      className={`block p-4 rounded-lg border bg-gradient-to-br from-${gradientFrom} to-${gradientTo} border-${borderColor} hover:shadow-md transition-shadow dark:bg-gray-700 dark:border-gray-600 dark:from-transparent dark:to-transparent`}
    >
      <div className="flex flex-col items-center text-center">
        <div className={`${textColor} dark:text-gray-100 mb-2`}>
          {icon}
        </div>
        <h3 className={`text-sm font-medium ${textColor} dark:text-gray-100`}>{title}</h3>
      </div>
    </Link>
  );
} 