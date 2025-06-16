'use client';

import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import DeleteModal from '@/components/ui/DeleteModal';
import IconButton from '@/components/ui/IconButton';
import { ClusterTemplate } from '@/lib/k8s-client';
import { Eye, Plus, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ClusterTemplatesPage() {
  const [templates, setTemplates] = useState<ClusterTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchTemplates = async () => {
    try {
      setError(null);
      const response = await fetch('/api/clustertemplates');

      if (!response.ok) {
        throw new Error(
          'Failed to fetch ClusterTemplates. Please make sure k0rdent and all related CRDs are installed.'
        );
      }

      const data = await response.json();
      setTemplates(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setError(null);
    fetchTemplates();
  };

  // Uncomment this function if you want to enable delete functionality
  // const handleDeleteTemplate = (templateName: string) => {
  //   setTemplateToDelete(templateName);
  //   setDeleteModalOpen(true);
  //   setDeleteError(null);
  // };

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

      // Remove the template from the list
      setTemplates((prevTemplates) =>
        prevTemplates.filter(
          (template) => template.metadata.name !== templateToDelete
        )
      );

      // Close the modal
      setDeleteModalOpen(false);
      setTemplateToDelete(null);
    } catch (err) {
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

  // Define columns for the DataTable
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
        <h1 className="text-2xl font-bold">Cluster Templates</h1>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={refreshing}
            isLoading={refreshing}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            aria-label="Refresh templates"
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button
            variant="primary"
            href="/create/clustertemplate"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Template
          </Button>
        </div>
      </div>

      <DataTable
        data={templates}
        columns={columns}
        keyExtractor={(template) => template.metadata.name}
        emptyState={{
          title: 'No Templates Found',
          description:
            "You don't have any cluster templates defined yet. Create your first template to get started.",
          actionLink: '/create/clustertemplate',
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
    </div>
  );
}
