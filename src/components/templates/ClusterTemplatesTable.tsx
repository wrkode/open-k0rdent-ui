'use client';

import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import DeleteModal from '@/components/ui/DeleteModal';
import IconButton from '@/components/ui/IconButton';
import { ClusterTemplate } from '@/lib/k8s-client';
import { Eye } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

interface ClusterTemplatesTableProps {
  templates: ClusterTemplate[];
}

export default function ClusterTemplatesTable({
  templates: initialTemplates
}: ClusterTemplatesTableProps) {
  const [templates, setTemplates] =
    useState<ClusterTemplate[]>(initialTemplates);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDeleteTemplate = (templateName: string) => {
    setTemplateToDelete(templateName);
    setDeleteModalOpen(true);
    setDeleteError(null);
  };

  const confirmDeleteTemplate = async () => {
    if (!templateToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(
        `/api/clustertemplates/${templateToDelete}`,
        {
          method: 'DELETE'
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete cluster template');
      }
      setTemplates((prevTemplates) =>
        prevTemplates.filter(
          (template) => template.metadata.name !== templateToDelete
        )
      );
      setDeleteModalOpen(false);
      setTemplateToDelete(null);
      toast.success('Cluster template deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'An error occurred');
      setDeleteError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDeleteTemplate = () => {
    setDeleteModalOpen(false);
    setTemplateToDelete(null);
    setDeleteError(null);
  };

  const columns: Column<ClusterTemplate>[] = [
    {
      header: 'Name',
      key: 'name',
      cell: (template) => (
        <Link
          href={`/clustertemplates/${template.metadata.name}`}
          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
        >
          {template.metadata.name}
        </Link>
      )
    },
    {
      header: 'Provider',
      key: 'provider',
      cell: (template) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {template.status?.providers?.join(', ') || 'N/A'}
        </span>
      )
    },
    {
      header: 'Chart',
      key: 'chart',
      cell: (template) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {template.spec?.helm?.chartSpec?.chart || 'N/A'}
        </span>
      )
    },
    {
      header: 'Version',
      key: 'version',
      cell: (template) => (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {template.spec?.helm?.chartSpec?.version || 'N/A'}
        </span>
      )
    },
    {
      header: 'Status',
      key: 'status',
      cell: (template) => (
        <span
          className={`px-2 py-1 text-xs rounded-full ${
            template.status?.valid
              ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
              : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
          }`}
        >
          {template.status?.valid ? 'Valid' : 'Invalid'}
        </span>
      )
    },
    {
      header: 'Created',
      key: 'created',
      cell: (template) => (
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {new Date(template.metadata.creationTimestamp).toLocaleDateString()}
        </span>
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
            href={`/clustertemplates/${template.metadata.name}`}
          />
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleDeleteTemplate(template.metadata.name)}
          >
            Delete
          </Button>
        </div>
      )
    }
  ];

  return (
    <>
      <DataTable
        data={templates}
        columns={columns}
        keyExtractor={(template) => template.metadata.name}
        emptyState={{
          title: 'No Templates Found',
          description:
            "You don't have any cluster templates defined yet. Create your first template to get started.",
          actionLink: '/clustertemplates/create',
          actionText: 'Create First Template'
        }}
        className="shadow-md"
      />
      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <DeleteModal
          isOpen={deleteModalOpen}
          onClose={cancelDeleteTemplate}
          onConfirm={confirmDeleteTemplate}
          isProcessing={isDeleting}
          title="Delete Cluster Template"
          resourceName={templateToDelete || ''}
          resourceType="Cluster Template"
          warning="This action cannot be undone. Any clusters using this template may be affected."
          error={deleteError}
        />
      )}
    </>
  );
}
