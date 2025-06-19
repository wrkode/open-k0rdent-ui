'use client';

import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import IconButton from '@/components/ui/IconButton';
import { ServiceTemplate } from '@/lib/k8s-client';
import { Eye, Plus } from 'lucide-react';
import Link from 'next/link';

interface ServiceTemplatesTableProps {
  initialServiceTemplates?: ServiceTemplate[];
}

export default function ServiceTemplatesTable({
  initialServiceTemplates = []
}: ServiceTemplatesTableProps) {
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
        const isCreating =
          template.metadata.creationTimestamp &&
          new Date().getTime() -
            new Date(template.metadata.creationTimestamp).getTime() <
            30000 && // 30 seconds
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
      cell: (template) => <span>{template.status?.description || '-'}</span>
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

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Service Templates</h1>
          <Button variant="outline" href="/addons" className="text-sm">
            Browse Catalog
          </Button>
        </div>
        <div className="flex gap-3">
          <Button
            variant="primary"
            href="/servicetemplates/create"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Template
          </Button>
        </div>
      </div>
      <DataTable
        data={initialServiceTemplates}
        columns={columns}
        keyExtractor={(template) => template.metadata.name}
        emptyState={{
          title: 'No Service Templates',
          description:
            'There are no service templates available. Create a new template to get started.',
          actionLink: '/servicetemplates/create',
          actionText: 'Create Template'
        }}
        className="shadow-md"
      />
    </>
  );
}
