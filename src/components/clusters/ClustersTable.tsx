'use client';

import ProviderIcon from '@/components/clusters/ProviderIcon';
import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import DeleteModal from '@/components/ui/DeleteModal';
import IconButton from '@/components/ui/IconButton';
import Select from '@/components/ui/Select';
import { ClusterDeployment } from '@/lib/k8s-client';
import { Edit, Eye, Plus, RefreshCw, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ClustersTableProps {
  clusters: ClusterDeployment[];
  availableNamespaces: string[];
  error: string | null;
}

export default function ClustersTable({
  clusters,
  availableNamespaces,
  error
}: ClustersTableProps) {
  const [filteredClusters, setFilteredClusters] =
    useState<ClusterDeployment[]>(clusters);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clusterToDelete, setClusterToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [namespaceFilter, setNamespaceFilter] = useState<string>('all');

  useEffect(() => {
    let filtered = [...clusters];
    if (namespaceFilter !== 'all') {
      filtered = filtered.filter(
        (cluster) => cluster.metadata.namespace === namespaceFilter
      );
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (cluster) =>
          cluster.metadata.name.toLowerCase().includes(term) ||
          (cluster.spec.template &&
            cluster.spec.template.toLowerCase().includes(term)) ||
          (cluster.metadata.namespace &&
            cluster.metadata.namespace.toLowerCase().includes(term))
      );
    }
    setFilteredClusters(filtered);
  }, [clusters, searchTerm, namespaceFilter]);

  const getStatusBadge = (cluster: ClusterDeployment) => {
    if (cluster.metadata.deletionTimestamp) {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
          Terminating
        </span>
      );
    }
    const readyCondition = cluster.status?.conditions?.find(
      (c) => c.type === 'Ready'
    );
    if (!readyCondition) {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-800">
          Unknown
        </span>
      );
    }
    if (readyCondition.status === 'True') {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
          Ready
        </span>
      );
    } else {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
          Not Ready
        </span>
      );
    }
  };

  const columns: Column<ClusterDeployment>[] = [
    {
      header: 'Name',
      key: 'name',
      cell: (cluster) => (
        <Link
          href={`/clusters/${cluster.metadata.name}`}
          className="hover:underline"
        >
          <div className="font-medium text-gray-900">
            {cluster.metadata.name}
          </div>
          <div className="text-sm text-gray-500">
            {cluster.metadata.namespace}
          </div>
        </Link>
      )
    },
    {
      header: 'Provider',
      key: 'provider',
      cell: (cluster) => (
        <div className="flex items-center justify-left">
          <ProviderIcon
            templateName={cluster.spec.template}
            showName={false}
            size={40}
          />
        </div>
      )
    },
    {
      header: 'Template',
      key: 'template',
      cell: (cluster) => (
        <Link
          href={`/clustertemplates/${cluster.spec.template}`}
          className="text-sm text-gray-900 hover:underline"
        >
          {cluster.spec.template}
        </Link>
      )
    },
    {
      header: 'Labels',
      key: 'labels',
      cell: (cluster) => (
        <div className="flex flex-wrap gap-1">
          {cluster.spec.config.clusterLabels &&
          Object.entries(cluster.spec.config.clusterLabels).length > 0 ? (
            Object.entries(cluster.spec.config.clusterLabels).map(
              ([key, value]) => (
                <span
                  key={key}
                  className="px-2 py-0.5 text-xs rounded-full bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-100 border border-blue-100 dark:border-blue-900"
                >
                  {key}={value}
                </span>
              )
            )
          ) : (
            <span className="text-xs text-gray-500">No labels</span>
          )}
        </div>
      )
    },
    {
      header: 'K8s Version',
      key: 'k8sVersion',
      cell: (cluster) => (
        <>
          <div className="text-sm text-gray-900">
            {cluster.status?.k8sVersion || '-'}
          </div>
          {cluster.status?.availableUpgrades &&
            cluster.status.availableUpgrades.length > 0 && (
              <div className="text-xs text-green-600">
                {cluster.status.availableUpgrades.length} upgrade
                {cluster.status.availableUpgrades.length > 1 ? 's' : ''}{' '}
                available
              </div>
            )}
        </>
      )
    },
    {
      header: 'Status',
      key: 'status',
      cell: (cluster) => (
        <>
          {getStatusBadge(cluster)}
          <div className="text-xs text-gray-500 mt-1">
            {cluster.metadata.deletionTimestamp
              ? 'Cluster is being deleted...'
              : cluster.status?.conditions
                  ?.find((c) => c.type === 'Ready')
                  ?.message?.substring(0, 40) || '-'}
          </div>
        </>
      )
    },
    {
      header: 'Created',
      key: 'created',
      cell: (cluster) => (
        <span className="text-sm text-gray-500">
          {new Date(cluster.metadata.creationTimestamp).toLocaleDateString()}
        </span>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      className: 'text-right',
      cell: (cluster) => (
        <div className="flex justify-end space-x-2">
          <IconButton
            icon={<Eye className="h-4 w-4" />}
            label="View Cluster Details"
            tooltip="View Details"
            variant="primary"
            href={`/clusters/${cluster.metadata.name}`}
          />
          <IconButton
            icon={<Edit className="h-4 w-4" />}
            label="Edit Cluster"
            tooltip="Edit"
            variant="secondary"
            href={`/clusters/${cluster.metadata.name}/edit`}
          />
          <IconButton
            icon={<Trash2 className="h-4 w-4" />}
            label="Delete Cluster"
            tooltip="Delete"
            variant="danger"
            onClick={(e) => {
              e.preventDefault();
              handleDeleteCluster(cluster.metadata.name);
            }}
          />
        </div>
      )
    }
  ];

  const handleDeleteCluster = (clusterName: string) => {
    setClusterToDelete(clusterName);
    setDeleteModalOpen(true);
    setDeleteError(null);
  };

  const confirmDeleteCluster = async () => {
    if (!clusterToDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/clusters/${clusterToDelete}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          namespace: 'kcm-system'
        })
      });
      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to delete cluster');
        throw new Error(errorData.error || 'Failed to delete cluster');
      }
      setDeleteModalOpen(false);
      setClusterToDelete(null);
      // Optionally, trigger a refresh here
      handleRefresh();
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      toast.success('Cluster deleted successfully');
      setIsDeleting(false);
    }
  };

  const cancelDeleteCluster = () => {
    setDeleteModalOpen(false);
    setClusterToDelete(null);
    setDeleteError(null);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setDeleteError(null);
    try {
      // Re-fetch clusters from the API route
      const response = await fetch('/api/clusters');
      if (!response.ok) {
        throw new Error('Failed to refresh clusters');
      }
      const data = await response.json();
      const allClusters = data.items || [];
      setFilteredClusters(allClusters);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsRefreshing(false);
    }
  };

  const namespaceOptions = [
    { value: 'all', label: 'All Namespaces' },
    ...availableNamespaces.map((ns) => ({ value: ns, label: ns }))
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
        <div className="space-x-3 flex items-center">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={isRefreshing}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            aria-label="Refresh clusters"
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button variant="success" href="/clusters/adopt">
            Adopt Cluster
          </Button>
          <Button
            variant="primary"
            href="/clusters/create"
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Create Cluster
          </Button>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        {/* Filters */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row gap-4 md:items-center">
          <div className="md:flex-1">
            <input
              type="text"
              placeholder="Search clusters..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 w-full"
            />
          </div>
          <div className="min-w-[200px]">
            <Select
              value={namespaceFilter}
              onChange={(e) => setNamespaceFilter(e.target.value)}
              options={namespaceOptions}
              aria-label="Filter by namespace"
            />
          </div>
        </div>
        <DataTable
          data={filteredClusters}
          columns={columns}
          keyExtractor={(cluster) => cluster.metadata.name}
          emptyState={{
            title: 'No managed clusters found',
            description: 'Get started by creating your first cluster',
            actionLink: '/clusters/create',
            actionText: 'Create your first cluster'
          }}
        />
      </div>
      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <DeleteModal
          isOpen={deleteModalOpen}
          onClose={cancelDeleteCluster}
          onConfirm={confirmDeleteCluster}
          isProcessing={isDeleting}
          title="Delete Cluster"
          resourceName={clusterToDelete || ''}
          resourceType="Cluster"
          warning="This will permanently delete all cluster resources and cannot be reversed."
          error={deleteError}
        />
      )}
    </>
  );
}
