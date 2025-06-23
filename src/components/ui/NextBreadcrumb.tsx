'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import React from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from './Breadcrumb';

export function NextBreadcrumb() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Skip breadcrumbs for login page
  if (pathname === '/login' || pathname === '/') {
    return null;
  }

  // Generate breadcrumb items from pathname
  const generateBreadcrumbs = () => {
    const segments = pathname.split('/').filter(Boolean);
    const breadcrumbs = [
      {
        label: 'dashboard',
        href: '/',
        isCurrent: segments.length === 0
      }
    ];

    let currentPath = '';
    segments.forEach((segment, index) => {
      currentPath += `/${segment}`;

      // Convert segment to readable label
      let label = segment.toLowerCase();

      // This is hacky but it works for now
      if (label === 'servicetemplates') {
        label = 'service templates';
      } else if (label === 'clustertemplates') {
        label = 'cluster templates';
      }

      // If this is the last segment and there's a namespace parameter, include it
      if (index === segments.length - 1) {
        const namespace = searchParams.get('namespace');
        if (namespace) {
          label = `${namespace} : ${label}`;
        }
      }

      breadcrumbs.push({
        label,
        href: currentPath,
        isCurrent: index === segments.length - 1
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((breadcrumb, index) => (
          <React.Fragment key={breadcrumb.href}>
            <BreadcrumbItem>
              {breadcrumb.isCurrent ? (
                <BreadcrumbPage>{breadcrumb.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink href={breadcrumb.href}>
                  {breadcrumb.label}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
