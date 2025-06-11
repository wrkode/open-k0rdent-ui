'use client';

import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import IconButton from '@/components/ui/IconButton';
import { MultiClusterService } from '@/lib/k8s-client';
import { Eye, Plus, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ServicesPage() {
  const [services, setServices] = useState<MultiClusterService[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = async () => {
    try {
      setError(null);
      const response = await fetch('/api/services');
      if (!response.ok) {
        throw new Error(
          'Failed to fetch MultiClusterServices. Please make sure k0rdent and all related CRDs are installed.'
        );
      }
      const data = await response.json();
      setServices(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setError(null);
    fetchServices();
  };

  // Define columns for the DataTable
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
        // Check service-level conditions
        const statusConditions = service.status?.conditions || [];
        const isReady = statusConditions.some(
          (condition) =>
            condition.type === 'Ready' && condition.status === 'True'
        );

        // Get target clusters
        const targetClusters = service.status?.services || [];

        // If there are no target clusters, show "No Clusters" status
        if (targetClusters.length === 0) {
          return (
            <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-gray-100 text-gray-800">
              idle
            </span>
          );
        }

        // Calculate per-cluster progress
        if (targetClusters.length > 0) {
          // Count total services and ready services across all clusters
          let totalServices = 0;
          let readyServices = 0;

          // For each cluster, check the service conditions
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h2 className="text-red-800 font-semibold">Error</h2>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Multi-Cluster Services</h1>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={refreshing}
            isLoading={refreshing}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            aria-label="Refresh services"
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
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
    </div>
  );
}
