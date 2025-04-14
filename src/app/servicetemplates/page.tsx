'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ServiceTemplate } from '@/lib/k8s-client';
import DataTable, { Column } from '@/components/ui/DataTable';

export default function ServiceTemplatesPage() {
  const [serviceTemplates, setServiceTemplates] = useState<ServiceTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
      }
    };

    fetchServiceTemplates();
  }, []);

  // Define columns for the DataTable
  const columns: Column<ServiceTemplate>[] = [
    {
      header: 'Name',
      key: 'name',
      cell: (template) => (
        <Link 
          href={`/servicetemplates/${template.metadata.name}`}
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          {template.metadata.name}
        </Link>
      )
    },
    {
      header: 'Status',
      key: 'status',
      cell: (template) => (
        template.status?.valid ? (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
            Valid
          </span>
        ) : (
          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
            Invalid
          </span>
        )
      )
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
      cell: (template) => (
        <div className="flex space-x-2">
          <Link
            href={`/create/service?template=${template.metadata.name}`}
            className="text-indigo-600 hover:text-indigo-900"
          >
            Deploy
          </Link>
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
        <h1 className="text-2xl font-bold">Service Templates</h1>
        <Link
          href="/create/servicetemplate"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create Template
        </Link>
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