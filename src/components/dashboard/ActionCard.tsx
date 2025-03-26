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
      className={`bg-gradient-to-br from-${gradientFrom} to-${gradientTo} border border-${borderColor} ${textColor} rounded-lg p-4 flex flex-col items-center justify-center hover:shadow-md transition text-center`}
    >
      <div className="h-8 w-8 mb-2">
        {icon}
      </div>
      <span className="font-medium">{title}</span>
    </Link>
  );
} 