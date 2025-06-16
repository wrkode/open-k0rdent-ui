'use client';
import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import IconButton from '@/components/ui/IconButton';
import { MultiClusterService } from '@/lib/k8s-client';
import { Eye, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface ServicesTableProps {
  services: MultiClusterService[];
  error: string | null;
}

export default function ServicesTable({
  services: initialServices,
  error: initialError
}: ServicesTableProps) {
  const [services] = useState(initialServices);
  const [error] = useState(initialError);

  const columns: Column<MultiClusterService>[] = [
    {
      header: 'Name',
      key: 'name',
      cell: (service) => (
        <Link
          href={`/services/${service.metadata.name}`}
          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
        >
          {service.metadata.name}
        </Link>
      )
    },
    {
      header: 'Service Templates',
      key: 'templates',
      cell: (service) => (
        <span>
          {service.spec.serviceSpec.services.map((s) => s.template).join(', ')}
        </span>
      )
    },
    {
      header: 'Label Selector',
      key: 'labelSelector',
      cell: (service) =>
        service.spec.clusterSelector?.matchLabels ||
        service.spec.clusterSelector?.labelSelector?.matchLabels ? (
          <div className="flex flex-wrap gap-1">
            {Object.entries(
              service.spec.clusterSelector?.matchLabels ||
                service.spec.clusterSelector?.labelSelector?.matchLabels ||
                {}
            ).map(([key, value], index) => (
              <span
                key={index}
                className="px-2 py-0.5 text-xs rounded-full bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-100 border border-blue-100 dark:border-blue-900"
              >
                {key}={value}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-gray-500">No label selectors</span>
        )
    },
    {
      header: 'Status',
      key: 'status',
      cell: (service) => {
        const statusConditions = service.status?.conditions || [];
        const isReady = statusConditions.some(
          (condition) =>
            condition.type === 'Ready' && condition.status === 'True'
        );
        const targetClusters = service.status?.services || [];
        if (targetClusters.length === 0) {
          return (
            <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-gray-100 text-gray-800">
              idle
            </span>
          );
        }
        if (targetClusters.length > 0) {
          let totalServices = 0;
          let readyServices = 0;
          targetClusters.forEach((cluster) => {
            const clusterConditions = cluster.conditions || [];
            totalServices += clusterConditions.length;
            readyServices += clusterConditions.filter(
              (c) => c.status === 'True'
            ).length;
          });
          const progressPercentage =
            totalServices > 0
              ? Math.round((readyServices / totalServices) * 100)
              : 0;
          if (progressPercentage === 100) {
            return (
              <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-green-100 text-green-800">
                Ready
              </span>
            );
          } else {
            return (
              <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-yellow-100 text-yellow-800">
                {progressPercentage}% Complete
              </span>
            );
          }
        } else if (isReady) {
          return (
            <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-green-100 text-green-800">
              Ready
            </span>
          );
        } else {
          return (
            <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-yellow-100 text-yellow-800">
              In Progress
            </span>
          );
        }
      }
    },
    {
      header: 'Clusters',
      key: 'clusters',
      cell: (service) => {
        const targetClusters = service.status?.services || [];
        return <span>{targetClusters.length} clusters</span>;
      }
    },
    {
      header: 'Actions',
      key: 'actions',
      className: 'text-right',
      cell: (service) => (
        <div className="flex justify-end space-x-2">
          <IconButton
            icon={<Eye className="h-4 w-4" />}
            label="View Service Details"
            tooltip="View Details"
            variant="primary"
            href={`/services/${service.metadata.name}`}
          />
        </div>
      )
    }
  ];

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h2 className="text-red-800 font-semibold">Error</h2>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Multi-Cluster Services</h1>
        <div className="flex gap-3">
          <Button
            variant="primary"
            href="/create/service"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Deploy Service
          </Button>
        </div>
      </div>
      <DataTable
        data={services}
        columns={columns}
        keyExtractor={(service) => service.metadata.name}
        emptyState={{
          title: 'No Services',
          description:
            'There are no multi-cluster services available. Create a new service to get started.',
          actionLink: '/create/service',
          actionText: 'Create Service'
        }}
        className="shadow-md"
      />
    </>
  );
}
