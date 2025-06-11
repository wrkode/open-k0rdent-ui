import Link from 'next/link';
import React from 'react';
import { twMerge } from 'tailwind-merge';

interface BackLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export default function BackLink({
  href,
  children,
  className = ''
}: BackLinkProps) {
  return (
    <Link
      href={href}
      className={twMerge(
        'text-blue-600 hover:underline flex items-center',
        className
      )}
    >
      <span className="mr-1">&larr;</span> {children}
    </Link>
  );
}
