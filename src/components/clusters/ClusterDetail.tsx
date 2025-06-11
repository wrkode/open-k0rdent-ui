'use client';

import BackLink from '@/components/ui/BackLink';
import Button from '@/components/ui/Button';
import CodeBlock from '@/components/ui/CodeBlock';
import Modal from '@/components/ui/Modal';
import { ClusterDeployment } from '@/lib/k8s-client';
import { objectToYaml } from '@/lib/utils';
import { FileText } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface ClusterDetailProps {
  name: string;
}

export default function ClusterDetail({ name }: ClusterDetailProps) {
  const [cluster, setCluster] = useState<ClusterDeployment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloadingKubeconfig, setIsDownloadingKubeconfig] = useState(false);
  const [kubeconfigError, setKubeconfigError] = useState<string | null>(null);
  const [yamlModalOpen, setYamlModalOpen] = useState(false);
  const [yamlContent, setYamlContent] = useState<string>('');
  const [isLoadingYaml, setIsLoadingYaml] = useState(false);
  const [yamlError, setYamlError] = useState<string | null>(null);
  const [showDetailedFields, setShowDetailedFields] = useState(false);
  const [fullClusterData, setFullClusterData] = useState<any>(null);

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
        const errorMessage =
          errorData.error ||
          `Failed to fetch kubeconfig (HTTP ${response.status})`;
        console.error('Kubeconfig fetch error:', errorMessage);

        // Show a more user-friendly error message, including any helpful command
        setKubeconfigError(errorMessage);
        return;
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
        throw new Error(
          'Could not decode the kubeconfig data. It might be in an invalid format.'
        );
      }
    } catch (err) {
      setKubeconfigError(
        err instanceof Error ? err.message : 'Failed to download kubeconfig'
      );
      console.error('Error downloading kubeconfig:', err);
    } finally {
      setIsDownloadingKubeconfig(false);
    }
  };

  // Function to fetch and display YAML
  const viewClusterYaml = async () => {
    if (cluster) {
      setIsLoadingYaml(true);
      setYamlError(null);

      try {
        // First try to get from the API
        const response = await fetch(`/api/clusters/${name}/yaml`);
        if (!response.ok) {
          throw new Error(`Failed to fetch YAML (HTTP ${response.status})`);
        }

        // Get the complete data with all fields
        const data = await response.json();

        // Store the full data without any mutations for toggling detailed view
        setFullClusterData(JSON.parse(JSON.stringify(data)));
        console.log('Stored full cluster data for detailed view', data);

        // Filter out managedFields and status for initial clean YAML display
        const filteredData = JSON.parse(JSON.stringify(data));
        if (filteredData.metadata) {
          delete filteredData.metadata.managedFields;
        }
        delete filteredData.status;

        // Convert the filtered response to YAML format
        const yamlStr = objectToYaml(filteredData);
        setYamlContent(yamlStr);
        setYamlModalOpen(true);
      } catch (err) {
        console.error('Error fetching YAML:', err);

        // Fallback to converting the existing cluster object to YAML
        try {
          // Store the full data without any mutations for toggling detailed view
          setFullClusterData(JSON.parse(JSON.stringify(cluster)));
          console.log(
            'Stored fallback cluster data for detailed view',
            cluster
          );

          // Filter out managedFields and status for initial clean YAML display
          const filteredCluster = JSON.parse(JSON.stringify(cluster));
          if (filteredCluster.metadata) {
            delete filteredCluster.metadata.managedFields;
          }
          delete filteredCluster.status;

          const yamlStr = objectToYaml(filteredCluster);
          setYamlContent(yamlStr);
          setYamlModalOpen(true);
        } catch (yamlErr) {
          setYamlError('Failed to generate YAML for cluster');
          console.error('Error generating YAML:', yamlErr);
        }
      } finally {
        setIsLoadingYaml(false);
      }
    }
  };

  // Function to toggle between detailed and simplified YAML view
  const toggleDetailedView = () => {
    if (!fullClusterData) return;

    // Toggle the state
    const newShowDetailedFields = !showDetailedFields;
    setShowDetailedFields(newShowDetailedFields);

    if (newShowDetailedFields) {
      // Show everything - ensure we're using the full data object
      const yamlStr = objectToYaml(fullClusterData);
      setYamlContent(yamlStr);
      console.log('Showing full YAML with detailed fields');
    } else {
      // Hide detailed fields - create a deep copy to avoid mutating the original
      const filteredData = JSON.parse(JSON.stringify(fullClusterData));

      // Ensure we're explicitly removing both fields
      if (filteredData.metadata) {
        delete filteredData.metadata.managedFields;
      }

      delete filteredData.status;

      const yamlStr = objectToYaml(filteredData);
      setYamlContent(yamlStr);
      console.log('Showing simplified YAML without detailed fields');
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
        <Link
          href="/clusters"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
          Back to Clusters
        </Link>
      </div>
    );
  }

  if (!cluster) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h2 className="text-yellow-800 font-semibold">Cluster Not Found</h2>
        <p className="text-yellow-600">
          The requested cluster could not be found.
        </p>
        <Link
          href="/clusters"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
          Back to Clusters
        </Link>
      </div>
    );
  }

  const readyCondition = cluster.status?.conditions?.find(
    (c) => c.type === 'Ready'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center space-y-4 md:space-y-0">
        <div>
          <BackLink href="/clusters">Back to Clusters</BackLink>
          <h1 className="text-2xl font-bold mt-2">{cluster.metadata.name}</h1>

          {readyCondition && (
            <div className="mt-2">{getStatusBadge(readyCondition.status)}</div>
          )}
        </div>

        <div className="flex space-x-3">
          <Button
            variant="secondary"
            leftIcon={<FileText className="h-5 w-5 mr-1" />}
            onClick={viewClusterYaml}
            disabled={isLoadingYaml}
          >
            {isLoadingYaml ? 'Loading YAML...' : 'View YAML'}
          </Button>

          <Button
            onClick={downloadKubeconfig}
            isLoading={isDownloadingKubeconfig}
            disabled={isDownloadingKubeconfig}
          >
            {isDownloadingKubeconfig ? 'Downloading...' : 'Download Kubeconfig'}
          </Button>

          <Button href={`/clusters/${name}/edit`} variant="outline">
            Edit Cluster
          </Button>
        </div>
      </div>

      {yamlError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error Viewing YAML</h2>
          <p className="text-red-600">{yamlError}</p>
        </div>
      )}

      {kubeconfigError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">
            Error Downloading Kubeconfig
          </h2>
          <p className="text-red-600 whitespace-pre-line">{kubeconfigError}</p>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <h2 className="text-lg font-medium dark:text-gray-100">
            Cluster Information
          </h2>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Name
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {cluster.metadata.name}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Namespace
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {cluster.metadata.namespace}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Created
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {new Date(
                    cluster.metadata.creationTimestamp
                  ).toLocaleString()}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Template
                </h3>
                <p className="mt-1">
                  <Button
                    href={`/templates/${cluster.spec.template}`}
                    variant="outline"
                    size="sm"
                  >
                    {cluster.spec.template}
                  </Button>
                </p>
              </div>
            </div>
            <div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Kubernetes Version
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {cluster.status?.k8sVersion || 'Unknown'}
                </p>
                {cluster.status?.availableUpgrades &&
                  cluster.status.availableUpgrades.length > 0 && (
                    <div className="text-sm text-green-600 mt-1">
                      {cluster.status.availableUpgrades.length} upgrade
                      {cluster.status.availableUpgrades.length > 1 ? 's' : ''}{' '}
                      available
                    </div>
                  )}
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Region
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {cluster.spec.config.region}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Control Plane
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {cluster.spec.config.controlPlaneNumber} node
                  {cluster.spec.config.controlPlaneNumber !== 1 ? 's' : ''}
                  {cluster.spec.config.controlPlane?.instanceType
                    ? ` (${cluster.spec.config.controlPlane.instanceType})`
                    : ''}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Workers
                </h3>
                <p className="mt-1 dark:text-gray-300">
                  {cluster.spec.config.workersNumber} node
                  {cluster.spec.config.workersNumber !== 1 ? 's' : ''}
                  {cluster.spec.config.worker?.instanceType
                    ? ` (${cluster.spec.config.worker.instanceType})`
                    : ''}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cluster Labels */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <h2 className="text-lg font-medium dark:text-gray-100">
            Cluster Labels
          </h2>
        </div>
        <div className="px-6 py-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Labels determine which Multi-Cluster Services will be deployed to
            this cluster.
          </p>

          {cluster.spec.config.clusterLabels &&
          Object.entries(cluster.spec.config.clusterLabels).length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {Object.entries(cluster.spec.config.clusterLabels).map(
                ([key, value], index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm border border-blue-100 dark:border-blue-800"
                  >
                    <span className="font-medium">{key}</span>:
                    <span>{value}</span>
                  </span>
                )
              )}
            </div>
          ) : (
            <div className="text-sm text-gray-500 dark:text-gray-400 italic">
              This cluster has no labels. Without labels, Multi-Cluster Services
              cannot be deployed to this cluster.
            </div>
          )}
        </div>
      </div>

      {/* Status Conditions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <h2 className="text-lg font-medium dark:text-gray-100">
            Status Conditions
          </h2>
        </div>
        <div className="px-6 py-4">
          {cluster.status?.conditions &&
          cluster.status.conditions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      Type
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      Last Transition
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                    >
                      Message
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {cluster.status.conditions.map((condition, index) => (
                    <tr
                      key={index}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">
                        {condition.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {condition.status === 'True' ? (
                          <span className="text-green-600 dark:text-green-400">
                            True
                          </span>
                        ) : (
                          <span className="text-red-600 dark:text-red-400">
                            False
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(
                          condition.lastTransitionTime
                        ).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                        {condition.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              No conditions available
            </p>
          )}
        </div>
      </div>

      {/* Services Section */}
      {cluster.spec.serviceSpec?.services &&
        cluster.spec.serviceSpec.services.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <h2 className="text-lg font-medium dark:text-gray-100">
                Services
              </h2>
            </div>
            <div className="px-6 py-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Name
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Namespace
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                      >
                        Template
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {cluster.spec.serviceSpec.services.map((service, index) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-200">
                          {service.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {service.namespace}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {service.template}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      {/* YAML Modal */}
      <Modal
        isOpen={yamlModalOpen}
        onClose={() => setYamlModalOpen(false)}
        title={`YAML for ${cluster?.metadata.name}`}
        size="full"
      >
        <div className="flex flex-col h-full">
          <div className="mb-4 flex justify-between items-center">
            <div className="flex items-center">
              <label className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <input
                  type="checkbox"
                  checked={showDetailedFields}
                  onChange={toggleDetailedView}
                  className="mr-2 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                {showDetailedFields
                  ? 'Hide system fields (managedFields, status)'
                  : 'Show system fields (managedFields, status)'}
              </label>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // Create a download link for the YAML
                const blob = new Blob([yamlContent], { type: 'text/yaml' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${cluster?.metadata.name}-deployment.yaml`;
                document.body.appendChild(a);
                a.click();

                // Cleanup
                setTimeout(() => {
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }, 100);
              }}
            >
              Download YAML
            </Button>
          </div>
          <CodeBlock content={yamlContent} language="yaml" className="flex-1" />
        </div>
      </Modal>
    </div>
  );
}
