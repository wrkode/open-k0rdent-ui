'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ServiceTemplate } from '@/lib/k8s-client';
import DataTable, { Column } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import { Eye, Plus, RefreshCw } from 'lucide-react';

export default function ServiceTemplatesPage() {
  const [serviceTemplates, setServiceTemplates] = useState<ServiceTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchServiceTemplates = async () => {
    try {
      const response = await fetch('/api/servicetemplates');
      if (!response.ok) {
        throw new Error('Failed to fetch ServiceTemplates. Please make sure k0rdent and all related CRDs are installed.');
      }
      const data = await response.json();
      setServiceTemplates(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchServiceTemplates();

    // Set up polling to refresh templates every 5 seconds
    const intervalId = setInterval(fetchServiceTemplates, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchServiceTemplates();
  };

  // Define columns for the DataTable
  const columns: Column<ServiceTemplate>[] = [
    {
      header: 'Name',
      key: 'name',
      cell: (template) => (
        <Link 
          href={`/servicetemplates/${template.metadata.name}`}
          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
        >
          {template.metadata.name}
        </Link>
      )
    },
    {
      header: 'Status',
      key: 'status',
      cell: (template) => {
        const isCreating = template.metadata.creationTimestamp && 
          (new Date().getTime() - new Date(template.metadata.creationTimestamp).getTime()) < 30000 && // 30 seconds
          !template.status?.valid; // Only show creating if not yet valid

        if (isCreating) {
          return (
            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300">
              Creating
            </span>
          );
        }
        
        return template.status?.valid ? (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">
            Valid
          </span>
        ) : (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300">
            Invalid
          </span>
        );
      }
    },
    {
      header: 'Chart',
      key: 'chart',
      cell: (template) => (
        <span>{template.spec.helm?.chartSpec?.chart || '-'}</span>
      )
    },
    {
      header: 'Version',
      key: 'version',
      cell: (template) => (
        <span>{template.spec.helm?.chartSpec?.version || '-'}</span>
      )
    },
    {
      header: 'Description',
      key: 'description',
      className: 'truncate max-w-xs',
      cell: (template) => (
        <span>{template.status?.description || '-'}</span>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      className: 'text-right',
      cell: (template) => (
        <div className="flex justify-end space-x-2">
          <IconButton
            icon={<Eye className="h-4 w-4" />}
            label="View Template Details"
            tooltip="View Details"
            variant="primary"
            href={`/servicetemplates/${template.metadata.name}`}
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
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Service Templates</h1>
          <Button
            variant="outline"
            href="/addons"
            className="text-sm"
          >
            Browse Catalog
          </Button>
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={refreshing}
            isLoading={refreshing}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            aria-label="Refresh service templates"
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button
            variant="primary"
            href="/create/servicetemplate"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Template
          </Button>
        </div>
      </div>

      <DataTable
        data={serviceTemplates}
        columns={columns}
        keyExtractor={(template) => template.metadata.name}
        emptyState={{
          title: "No Service Templates",
          description: "There are no service templates available. Create a new template to get started.",
          actionLink: "/create/servicetemplate",
          actionText: "Create Template"
        }}
        className="shadow-md"
      />
    </div>
  );
} 