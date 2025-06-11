'use client';

import { ClusterDeployment } from '@/lib/k8s-client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect, useState } from 'react';

interface EditClusterPageProps {
  params: Promise<{
    name: string;
  }>;
}

// Extended config type to include k0s property
interface ExtendedClusterConfig {
  controlPlaneNumber: number;
  workersNumber: number;
  publicIP: boolean;
  region?: string;
  clusterIdentity?: any;
  clusterLabels?: Record<string, string>;
  controlPlane?: any;
  worker?: any;
  k0s?: {
    version: string;
  };
  [key: string]: any;
}

// Extended cluster type
interface ExtendedClusterDeployment extends Omit<ClusterDeployment, 'spec'> {
  spec: {
    template: string;
    credential: string;
    propagateCredentials?: boolean;
    config: ExtendedClusterConfig;
    serviceSpec?: any;
    [key: string]: any;
  };
}

export default function EditClusterPage({ params }: EditClusterPageProps) {
  // Unwrap the params Promise using React.use()
  const resolvedParams = use(params);
  const { name } = resolvedParams;

  const router = useRouter();
  const [cluster, setCluster] = useState<ExtendedClusterDeployment | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availableUpgrades, setAvailableUpgrades] = useState<string[]>([]);
  const [selectedUpgrade, setSelectedUpgrade] = useState<string>('');
  const [formData, setFormData] = useState<any>({
    controlPlaneNumber: 0,
    workersNumber: 0,
    publicIP: false,
    clusterLabels: {} as Record<string, string>
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [labelKeys, setLabelKeys] = useState<string[]>(['']);
  const [labelValues, setLabelValues] = useState<string[]>(['']);

  // Fetch cluster data on component mount
  useEffect(() => {
    const fetchCluster = async () => {
      try {
        const response = await fetch(`/api/clusters/${name}`);
        if (!response.ok) {
          throw new Error('Failed to fetch cluster details');
        }

        const data = await response.json();
        setCluster(data);

        // Initialize form data with cluster configuration
        if (data.spec && data.spec.config) {
          const existingLabels = data.spec.config.clusterLabels || {};

          setFormData({
            controlPlaneNumber:
              Number(data.spec.config.controlPlaneNumber) || 0,
            workersNumber: Number(data.spec.config.workersNumber) || 0,
            publicIP: !!data.spec.config.publicIP,
            clusterLabels: existingLabels
          });

          // Initialize label keys and values from existing labels
          if (Object.keys(existingLabels).length > 0) {
            const keys = Object.keys(existingLabels);
            const values = keys.map((key) => existingLabels[key]);
            setLabelKeys(keys);
            setLabelValues(values);
          }
        }

        // Set available upgrades if any
        if (
          data.status &&
          data.status.availableUpgrades &&
          data.status.availableUpgrades.length > 0
        ) {
          setAvailableUpgrades(data.status.availableUpgrades);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchCluster();
  }, [name]);

  // Handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({
        ...formData,
        [name]: checked
      });
    } else if (type === 'number') {
      setFormData({
        ...formData,
        [name]: Number(value)
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  // Handle upgrade selection
  const handleUpgradeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedUpgrade(e.target.value);
  };

  // Handle label changes
  const handleLabelChange = (index: number, isKey: boolean, value: string) => {
    if (isKey) {
      const newLabelKeys = [...labelKeys];
      newLabelKeys[index] = value;
      setLabelKeys(newLabelKeys);
    } else {
      const newLabelValues = [...labelValues];
      newLabelValues[index] = value;
      setLabelValues(newLabelValues);
    }

    // Update formData.clusterLabels based on current label keys and values
    const updatedLabels: Record<string, string> = {};
    labelKeys.forEach((key, i) => {
      if (key.trim() && i < labelValues.length) {
        updatedLabels[key] = labelValues[i];
      }
    });

    setFormData({
      ...formData,
      clusterLabels: updatedLabels
    });
  };

  // Add new label
  const addLabel = () => {
    setLabelKeys([...labelKeys, '']);
    setLabelValues([...labelValues, '']);
  };

  // Remove label
  const removeLabel = (index: number) => {
    const newLabelKeys = labelKeys.filter((_, i) => i !== index);
    const newLabelValues = labelValues.filter((_, i) => i !== index);

    setLabelKeys(newLabelKeys);
    setLabelValues(newLabelValues);

    // Update formData.clusterLabels
    const updatedLabels: Record<string, string> = {};
    newLabelKeys.forEach((key, i) => {
      if (key.trim() && i < newLabelValues.length) {
        updatedLabels[key] = newLabelValues[i];
      }
    });

    setFormData({
      ...formData,
      clusterLabels: updatedLabels
    });
  };

  // Handle form submission for updates
  const handleUpdateCluster = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    if (!cluster) {
      setError('No cluster data found');
      setSubmitting(false);
      return;
    }

    try {
      // Create updated cluster object
      const updatedCluster: ExtendedClusterDeployment = { ...cluster };

      // Build the final labels object from the label keys and values
      const finalLabels: Record<string, string> = {};
      labelKeys.forEach((key, index) => {
        if (key.trim() && index < labelValues.length) {
          finalLabels[key] = labelValues[index];
        }
      });

      // Update configuration
      if (updatedCluster.spec && updatedCluster.spec.config) {
        updatedCluster.spec.config = {
          ...updatedCluster.spec.config,
          controlPlaneNumber: Number(formData.controlPlaneNumber),
          workersNumber: Number(formData.workersNumber),
          publicIP: formData.publicIP,
          clusterLabels: finalLabels // Add the cluster labels
        };
      }

      // Add the k0s version upgrade if selected
      if (selectedUpgrade && availableUpgrades.includes(selectedUpgrade)) {
        // Create a k0s config object if it doesn't exist
        if (!updatedCluster.spec) {
          updatedCluster.spec = { ...cluster?.spec } as any;
        }

        if (!updatedCluster.spec.config) {
          updatedCluster.spec.config = {} as ExtendedClusterConfig;
        }

        // Add k0s property
        updatedCluster.spec.config = {
          ...updatedCluster.spec.config,
          k0s: { version: selectedUpgrade }
        };
      }

      // Submit to API
      const response = await fetch(`/api/clusters/${name}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resource: updatedCluster,
          namespace: updatedCluster.metadata.namespace || 'kcm-system'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update cluster');
      }

      // Show success message
      setSuccess(
        selectedUpgrade
          ? `Cluster updated successfully! Kubernetes version will be upgraded to ${selectedUpgrade}.`
          : 'Cluster configuration updated successfully!'
      );

      // Clear selected upgrade
      setSelectedUpgrade('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Edit Cluster</h1>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !cluster) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Edit Cluster</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
          <Link
            href="/clusters"
            className="text-blue-600 hover:underline mt-4 inline-block"
          >
            Back to Clusters
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Edit Cluster: {name}</h1>
        <div className="flex space-x-3">
          <Link
            href={`/clusters/${name}`}
            className="text-blue-600 hover:underline"
          >
            &larr; Back to Cluster Details
          </Link>
          <Link href="/clusters" className="text-blue-600 hover:underline">
            &larr; Back to Clusters
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <h2 className="text-green-800 font-semibold">Success</h2>
          <p className="text-green-600">{success}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Cluster Configuration</h2>
        </div>

        <form onSubmit={handleUpdateCluster} className="p-6 space-y-6">
          {/* Basic Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="controlPlaneNumber"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Control Plane Nodes
              </label>
              <input
                type="number"
                id="controlPlaneNumber"
                name="controlPlaneNumber"
                value={formData.controlPlaneNumber}
                onChange={handleInputChange}
                min="1"
                max="7"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                Number of control plane nodes (1-7)
              </p>
            </div>

            <div>
              <label
                htmlFor="workersNumber"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Worker Nodes
              </label>
              <input
                type="number"
                id="workersNumber"
                name="workersNumber"
                value={formData.workersNumber}
                onChange={handleInputChange}
                min="0"
                max="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                Number of worker nodes (0-100)
              </p>
            </div>

            {/* Public IP checkbox */}
            <div className="flex items-center mt-2">
              <input
                type="checkbox"
                id="publicIP"
                name="publicIP"
                checked={formData.publicIP}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label
                htmlFor="publicIP"
                className="ml-2 block text-sm text-gray-700"
              >
                Assign Public IP
              </label>
            </div>
          </div>

          {/* Cluster Labels Section */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-medium mb-4">Cluster Labels</h3>

            <p className="text-sm text-gray-600 mb-4">
              Labels determine which Multi-Cluster Services will be deployed to
              this cluster. Services with matching label selectors will be
              deployed to this cluster.
            </p>

            <div className="space-y-3">
              {labelKeys.map((key, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={key}
                      onChange={(e) =>
                        handleLabelChange(index, true, e.target.value)
                      }
                      placeholder="Label key"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      value={labelValues[index]}
                      onChange={(e) =>
                        handleLabelChange(index, false, e.target.value)
                      }
                      placeholder="Label value"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLabel(index)}
                    className="p-2 text-red-600 hover:text-red-800"
                    aria-label="Remove label"
                  >
                    <span className="text-xl">×</span>
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addLabel}
                className="px-3 py-2 border border-dashed border-gray-300 rounded-md text-sm text-blue-600 hover:text-blue-800 hover:border-blue-300 w-full flex items-center justify-center"
              >
                <span className="mr-1">+</span> Add Label
              </button>
            </div>
          </div>

          {/* Version Upgrade Section */}
          {availableUpgrades.length > 0 && (
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium mb-4">
                Kubernetes Version Upgrade
              </h3>

              <div>
                <label
                  htmlFor="k8sVersion"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Current Version
                </label>
                <div className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-700 bg-gray-50">
                  {cluster?.status?.k8sVersion || 'Unknown'}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Current Kubernetes version of the cluster
                </p>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="upgradeVersion"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Upgrade to Version
                </label>
                <select
                  id="upgradeVersion"
                  name="upgradeVersion"
                  value={selectedUpgrade}
                  onChange={handleUpgradeChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a version to upgrade to</option>
                  {availableUpgrades.map((version) => (
                    <option key={version} value={version}>
                      {version}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Available versions for upgrade
                </p>
              </div>

              {selectedUpgrade && (
                <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-yellow-800 text-sm">
                    <span className="font-semibold">Note:</span> Upgrading
                    Kubernetes version is a significant operation. Ensure you
                    have proper backups before proceeding.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Link
              href={`/clusters/${name}`}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
            >
              {submitting ? 'Updating...' : 'Update Cluster'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
