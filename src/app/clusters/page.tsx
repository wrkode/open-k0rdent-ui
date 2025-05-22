'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ClusterDeployment } from '@/lib/k8s-client';
import DataTable, { Column } from '@/components/ui/DataTable';
import Button from '@/components/ui/Button';
import IconButton from '@/components/ui/IconButton';
import Select from '@/components/ui/Select';
import { Eye, Edit, Trash2, RefreshCw, Plus } from 'lucide-react';
import ProviderIcon from '@/components/clusters/ProviderIcon';

export default function ClusterDashboard() {
  const [clusters, setClusters] = useState<ClusterDeployment[]>([]);
  const [filteredClusters, setFilteredClusters] = useState<ClusterDeployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clusterToDelete, setClusterToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [namespaceFilter, setNamespaceFilter] = useState<string>('all');
  const [availableNamespaces, setAvailableNamespaces] = useState<string[]>([]);
  const router = useRouter();

  const fetchClusters = async () => {
    try {
      const response = await fetch('/api/clusters');
      if (!response.ok) {
        throw new Error('Failed to fetch ClusterDeployments. Please make sure k0rdent and all related CRDs are installed.');
      }
      const data = await response.json();
      const allClusters = data.items || [];
      setClusters(allClusters);
      
      // Extract unique namespaces for filtering
      const namespaces = [...new Set(allClusters.map((cluster: ClusterDeployment) => cluster.metadata.namespace))] as string[];
      setAvailableNamespaces(namespaces);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchClusters();
  }, []);

  // Apply filters whenever clusters, search term, or namespace filter changes
  useEffect(() => {
    let filtered = [...clusters];
    
    // Apply namespace filter
    if (namespaceFilter !== 'all') {
      filtered = filtered.filter(cluster => cluster.metadata.namespace === namespaceFilter);
    }
    
    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(cluster => 
        cluster.metadata.name.toLowerCase().includes(term) ||
        (cluster.spec.template && cluster.spec.template.toLowerCase().includes(term)) ||
        (cluster.metadata.namespace && cluster.metadata.namespace.toLowerCase().includes(term))
      );
    }
    
    setFilteredClusters(filtered);
  }, [clusters, searchTerm, namespaceFilter]);

  // Helper to determine status badge color based on conditions
  const getStatusBadge = (cluster: ClusterDeployment) => {
    // Check if the cluster is being deleted
    if (cluster.metadata.deletionTimestamp) {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
          Terminating
        </span>
      );
    }
  
    const readyCondition = cluster.status?.conditions?.find(c => c.type === 'Ready');
    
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

  // Define columns for the DataTable
  const columns: Column<ClusterDeployment>[] = [
    {
      header: 'Name',
      key: 'name',
      cell: (cluster) => (
        <Link href={`/clusters/${cluster.metadata.name}`} className="hover:underline">
          <div className="font-medium text-gray-900">{cluster.metadata.name}</div>
          <div className="text-sm text-gray-500">{cluster.metadata.namespace}</div>
        </Link>
      )
    },
    {
      header: 'Provider',
      key: 'provider',
      cell: (cluster) => (
        <div className="flex items-center justify-left">
          <ProviderIcon templateName={cluster.spec.template} showName={false} size={40} />
        </div>
      )
    },
    {
      header: 'Template',
      key: 'template',
      cell: (cluster) => (
        <Link href={`/clustertemplates/${cluster.spec.template}`} className="text-sm text-gray-900 hover:underline">
          {cluster.spec.template}
        </Link>
      )
    },
    {
      header: 'Labels',
      key: 'labels',
      cell: (cluster) => (
        <div className="flex flex-wrap gap-1">
          {cluster.spec.config.clusterLabels && Object.entries(cluster.spec.config.clusterLabels).length > 0 ? (
            Object.entries(cluster.spec.config.clusterLabels).map(([key, value], index) => (
              <span key={index} className="px-2 py-0.5 text-xs rounded-full bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-100 border border-blue-100 dark:border-blue-900">
                {key}={value}
              </span>
            ))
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
          <div className="text-sm text-gray-900">{cluster.status?.k8sVersion || '-'}</div>
          {cluster.status?.availableUpgrades && cluster.status.availableUpgrades.length > 0 && (
            <div className="text-xs text-green-600">
              {cluster.status.availableUpgrades.length} upgrade{cluster.status.availableUpgrades.length > 1 ? 's' : ''} available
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
            {cluster.metadata.deletionTimestamp ? 
              'Cluster is being deleted...' : 
              cluster.status?.conditions?.find(c => c.type === 'Ready')?.message?.substring(0, 40) || '-'}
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
          <IconButton
            icon={<RefreshCw className="h-4 w-4" />}
            label="Refresh Clusters"
            tooltip="Refresh"
            variant="info"
            onClick={(e) => {
              e.preventDefault();
              handleRefresh();
            }}
          />
        </div>
      )
    }
  ];

  // Function to handle cluster deletion
  const handleDeleteCluster = (clusterName: string) => {
    setClusterToDelete(clusterName);
    setDeleteModalOpen(true);
    setDeleteError(null);
  };

  // Function to confirm cluster deletion
  const confirmDeleteCluster = async () => {
    if (!clusterToDelete) return;
    
    setIsDeleting(true);
    setDeleteError(null);
    
    try {
      const response = await fetch(`/api/clusters/${clusterToDelete}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          namespace: 'kcm-system'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete cluster');
      }

      // Instead of removing the cluster, mark it as being deleted
      setClusters(prevClusters => prevClusters.map(cluster => {
        if (cluster.metadata.name === clusterToDelete) {
          // Add a deletionTimestamp to the cluster metadata
          return {
            ...cluster,
            metadata: {
              ...cluster.metadata,
              deletionTimestamp: new Date().toISOString()
            }
          };
        }
        return cluster;
      }));
      
      // Close the modal
      setDeleteModalOpen(false);
      setClusterToDelete(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsDeleting(false);
    }
  };

  // Function to cancel deletion
  const cancelDeleteCluster = () => {
    setDeleteModalOpen(false);
    setClusterToDelete(null);
    setDeleteError(null);
  };

  // Function to handle refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    setError(null);
    fetchClusters();
  };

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

  // Generate namespace options for the Select component
  const namespaceOptions = [
    { value: 'all', label: 'All Namespaces' },
    ...availableNamespaces.map(ns => ({ value: ns, label: ns }))
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Clusters</h1>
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
          <Button
            variant="success"
            href="/clusters/adopt"
          >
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
            title: "No managed clusters found",
            description: "Get started by creating your first cluster",
            actionLink: "/clusters/create",
            actionText: "Create your first cluster"
          }}
        />
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 dark:bg-black dark:bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg p-6 shadow-xl max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Confirm Deletion</h2>
            <p className="mb-6">
              Are you sure you want to delete the cluster <span className="font-semibold">{clusterToDelete}</span>?
              This action cannot be undone.
            </p>
            
            {deleteError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                <p className="text-red-600 text-sm">{deleteError}</p>
              </div>
            )}
            
            <div className="flex justify-end space-x-3">
              <Button
                variant="secondary"
                onClick={cancelDeleteCluster}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={confirmDeleteCluster}
                disabled={isDeleting}
                isLoading={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Cluster'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 