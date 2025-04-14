'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClusterDeployment } from '@/lib/k8s-client';
import DataTable, { Column } from '@/components/ui/DataTable';

export default function ClusterDashboard() {
  const [clusters, setClusters] = useState<ClusterDeployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [clusterToDelete, setClusterToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchClusters = async () => {
    try {
      const response = await fetch('/api/clusters');
      if (!response.ok) {
        throw new Error('Failed to fetch ClusterDeployments. Please make sure k0rdent and all related CRDs are installed.');
      }
      const data = await response.json();
      setClusters(data.items || []);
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
              <span key={index} className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 border border-blue-100">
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
        <div className="flex justify-end space-x-3">
          <Link
            href={`/clusters/${cluster.metadata.name}`}
            className="text-blue-600 hover:text-blue-900"
          >
            Details
          </Link>
          <Link
            href={`/clusters/${cluster.metadata.name}/edit`}
            className="text-indigo-600 hover:text-indigo-900"
          >
            Edit
          </Link>
          <button
            onClick={(e) => {
              e.preventDefault();
              handleDeleteCluster(cluster.metadata.name);
            }}
            className="text-red-600 hover:text-red-900"
          >
            Delete
          </button>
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

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Clusters</h1>
        <div className="flex space-x-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            aria-label="Refresh clusters"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link
            href="/clusters/create"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create New Cluster
          </Link>
        </div>
      </div>

      <DataTable
        data={clusters}
        columns={columns}
        keyExtractor={(cluster) => cluster.metadata.name}
        emptyState={{
          title: "No managed clusters found",
          description: "Get started by creating your first cluster",
          actionLink: "/clusters/create",
          actionText: "Create your first cluster"
        }}
      />

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-xl max-w-md w-full">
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
              <button
                onClick={cancelDeleteCluster}
                disabled={isDeleting}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteCluster}
                disabled={isDeleting}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:bg-red-400"
              >
                {isDeleting ? 'Deleting...' : 'Delete Cluster'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 