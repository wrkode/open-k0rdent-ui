'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClusterDeployment } from '@/lib/k8s-client';

interface ClusterDetailProps {
  name: string;
}

export default function ClusterDetail({ name }: ClusterDetailProps) {
  const [cluster, setCluster] = useState<ClusterDeployment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloadingKubeconfig, setIsDownloadingKubeconfig] = useState(false);
  const [kubeconfigError, setKubeconfigError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClusterDetails = async () => {
      try {
        const response = await fetch(`/api/clusters/${name}`);
        if (!response.ok) {
          throw new Error('Failed to fetch cluster details');
        }
        const data = await response.json();
        setCluster(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchClusterDetails();
  }, [name]);

  // Function to download kubeconfig
  const downloadKubeconfig = async () => {
    setIsDownloadingKubeconfig(true);
    setKubeconfigError(null);
    
    try {
      console.log(`Requesting kubeconfig for cluster ${name}`);
      const response = await fetch(`/api/clusters/${name}/kubeconfig`);
      
      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.error || `Failed to fetch kubeconfig (HTTP ${response.status})`;
        console.error('Kubeconfig fetch error:', errorMessage);
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      
      if (!data.kubeconfig) {
        throw new Error('Received empty kubeconfig data from server');
      }
      
      // Convert base64 to blob
      try {
        const kubeconfig = atob(data.kubeconfig);
        const blob = new Blob([kubeconfig], { type: 'text/yaml' });
        
        // Create download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = data.filename || `${name}-kubeconfig.yaml`;
        document.body.appendChild(a);
        a.click();
        
        // Cleanup
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 100);
      } catch (decodeError) {
        console.error('Error decoding kubeconfig:', decodeError);
        throw new Error('Could not decode the kubeconfig data. It might be in an invalid format.');
      }
      
    } catch (err) {
      setKubeconfigError(err instanceof Error ? err.message : 'Failed to download kubeconfig');
      console.error('Error downloading kubeconfig:', err);
    } finally {
      setIsDownloadingKubeconfig(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'True') {
      return (
        <span className="px-3 py-1 text-sm rounded-full bg-green-100 text-green-800">
          Ready
        </span>
      );
    } else {
      return (
        <span className="px-3 py-1 text-sm rounded-full bg-yellow-100 text-yellow-800">
          Not Ready
        </span>
      );
    }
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
        <Link href="/clusters" className="text-blue-600 hover:underline mt-4 inline-block">
          Back to Clusters
        </Link>
      </div>
    );
  }

  if (!cluster) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h2 className="text-yellow-800 font-semibold">Cluster Not Found</h2>
        <p className="text-yellow-600">The requested cluster could not be found.</p>
        <Link href="/clusters" className="text-blue-600 hover:underline mt-4 inline-block">
          Back to Clusters
        </Link>
      </div>
    );
  }

  const readyCondition = cluster.status?.conditions?.find(c => c.type === 'Ready');

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link href="/clusters" className="text-blue-600 hover:underline">
            &larr; Back to Clusters
          </Link>
          <h1 className="text-2xl font-bold">{cluster.metadata.name}</h1>
          {readyCondition && getStatusBadge(readyCondition.status)}
        </div>
        <div className="flex space-x-2">
          <button
            onClick={downloadKubeconfig}
            disabled={isDownloadingKubeconfig}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400"
          >
            {isDownloadingKubeconfig ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Downloading...
              </>
            ) : (
              <>
                <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 7V17M12 17L16 13M12 17L8 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M20 21H4C3.44772 21 3 20.5523 3 20V4C3 3.44772 3.44772 3 4 3H20C20.5523 3 21 3.44772 21 4V20C21 20.5523 20.5523 21 20 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Download Kubeconfig
              </>
            )}
          </button>
        </div>
      </div>

      {kubeconfigError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error Downloading Kubeconfig</h2>
          <p className="text-red-600">{kubeconfigError}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Cluster Information</h2>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Name</h3>
                <p className="mt-1">{cluster.metadata.name}</p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Namespace</h3>
                <p className="mt-1">{cluster.metadata.namespace}</p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Created</h3>
                <p className="mt-1">{new Date(cluster.metadata.creationTimestamp).toLocaleString()}</p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Template</h3>
                <p className="mt-1">
                  <Link href={`/templates/${cluster.spec.template}`} className="text-blue-600 hover:underline">
                    {cluster.spec.template}
                  </Link>
                </p>
              </div>
            </div>
            <div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Kubernetes Version</h3>
                <p className="mt-1">{cluster.status?.k8sVersion || 'Unknown'}</p>
                {cluster.status?.availableUpgrades && cluster.status.availableUpgrades.length > 0 && (
                  <div className="text-sm text-green-600 mt-1">
                    {cluster.status.availableUpgrades.length} upgrade{cluster.status.availableUpgrades.length > 1 ? 's' : ''} available
                  </div>
                )}
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Region</h3>
                <p className="mt-1">{cluster.spec.config.region}</p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Control Plane</h3>
                <p className="mt-1">
                  {cluster.spec.config.controlPlaneNumber} node{cluster.spec.config.controlPlaneNumber !== 1 ? 's' : ''}
                  {cluster.spec.config.controlPlane?.instanceType ? ` (${cluster.spec.config.controlPlane.instanceType})` : ''}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Workers</h3>
                <p className="mt-1">
                  {cluster.spec.config.workersNumber} node{cluster.spec.config.workersNumber !== 1 ? 's' : ''}
                  {cluster.spec.config.worker?.instanceType ? ` (${cluster.spec.config.worker.instanceType})` : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cluster Labels */}
      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Cluster Labels</h2>
        </div>
        <div className="px-6 py-4">
          <p className="text-sm text-gray-600 mb-4">
            Labels determine which Multi-Cluster Services will be deployed to this cluster.
          </p>
          
          {cluster.spec.config.clusterLabels && Object.entries(cluster.spec.config.clusterLabels).length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {Object.entries(cluster.spec.config.clusterLabels).map(([key, value], index) => (
                <span key={index} className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm border border-blue-100">
                  <span className="font-medium">{key}</span>:<span>{value}</span>
                </span>
              ))}
            </div>
          ) : (
            <div className="text-sm text-gray-500 italic">
              This cluster has no labels. Without labels, Multi-Cluster Services cannot be deployed to this cluster.
            </div>
          )}
        </div>
      </div>

      {/* Status Conditions */}
      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Status Conditions</h2>
        </div>
        <div className="px-6 py-4">
          {cluster.status?.conditions && cluster.status.conditions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Transition</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {cluster.status.conditions.map((condition, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{condition.type}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {condition.status === 'True' ? (
                          <span className="text-green-600">True</span>
                        ) : (
                          <span className="text-red-600">False</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(condition.lastTransitionTime).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{condition.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No conditions available</p>
          )}
        </div>
      </div>

      {/* Services Section */}
      {cluster.spec.serviceSpec?.services && cluster.spec.serviceSpec.services.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-medium">Services</h2>
          </div>
          <div className="px-6 py-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Namespace</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Template</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {cluster.spec.serviceSpec.services.map((service, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{service.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{service.namespace}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{service.template}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 