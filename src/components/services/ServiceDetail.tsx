'use client';

import BackLink from '@/components/ui/BackLink';
import Button from '@/components/ui/Button';
import DeleteModal from '@/components/ui/DeleteModal';
import { ClusterDeployment, MultiClusterService } from '@/lib/k8s-client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface ServiceDetailProps {
  name: string;
}

export default function ServiceDetail({ name }: ServiceDetailProps) {
  const router = useRouter();
  const [service, setService] = useState<MultiClusterService | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clusters, setClusters] = useState<ClusterDeployment[]>([]);
  const [matchingClusters, setMatchingClusters] = useState<ClusterDeployment[]>(
    []
  );
  const [expandedClusters, setExpandedClusters] = useState<
    Record<string, boolean>
  >({});
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch service details
        const serviceResponse = await fetch(`/api/services/${name}`);
        if (!serviceResponse.ok) {
          throw new Error('Failed to fetch service details');
        }
        const serviceData = await serviceResponse.json();
        setService(serviceData);

        // Fetch all clusters to check for label matches
        const clustersResponse = await fetch('/api/clusters');
        if (!clustersResponse.ok) {
          throw new Error('Failed to fetch clusters');
        }
        const clustersData = await clustersResponse.json();
        setClusters(clustersData.items || []);

        // Identify matching clusters based on labels
        if (
          serviceData &&
          clustersData.items &&
          clustersData.items.length > 0
        ) {
          const matchLabels =
            serviceData.spec?.clusterSelector?.matchLabels ||
            serviceData.spec?.clusterSelector?.labelSelector?.matchLabels ||
            {};

          const matches = clustersData.items.filter(
            (cluster: ClusterDeployment) => {
              const clusterLabels = cluster.spec?.config?.clusterLabels || {};
              // A cluster matches if it has ALL the labels specified in matchLabels
              return Object.entries(matchLabels).every(
                ([key, value]) => clusterLabels[key] === value
              );
            }
          );

          setMatchingClusters(matches);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [name]);

  const handleDeleteClick = () => {
    setDeleteModalOpen(true);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const response = await fetch(`/api/services/${name}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete service');
      }

      router.push('/services');
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setDeleteError(null);
  };

  const toggleClusterExpanded = (clusterName: string) => {
    setExpandedClusters((prev) => ({
      ...prev,
      [clusterName]: !prev[clusterName]
    }));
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
          href="/services"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
          Back to Services
        </Link>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h2 className="text-yellow-800 font-semibold">Service Not Found</h2>
        <p className="text-yellow-600">
          The requested service could not be found.
        </p>
        <Link
          href="/services"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
          Back to Services
        </Link>
      </div>
    );
  }

  const statusConditions = service.status?.conditions || [];

  // NOTE: Isn't used yet, uncomment if needed
  // const isReady = statusConditions.some(
  //   (condition) => condition.type === 'Ready' && condition.status === 'True'
  // );

  // Check if there are target clusters
  const hasTargetClusters =
    service.status?.services && service.status.services.length > 0;

  // Calculate overall service status progress
  let totalServices = 0;
  let readyServices = 0;
  let progressPercentage = 0;

  if (hasTargetClusters) {
    // For each cluster, check the service conditions
    service.status?.services?.forEach((cluster) => {
      const clusterConditions = cluster.conditions || [];
      totalServices += clusterConditions.length;
      readyServices += clusterConditions.filter(
        (c) => c.status === 'True'
      ).length;
    });

    progressPercentage =
      totalServices > 0 ? Math.round((readyServices / totalServices) * 100) : 0;
  }

  // Helper function to get status badge color based on condition status
  const getStatusBadge = (status: string) => {
    if (status === 'True') {
      return (
        <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-green-100 text-green-800">
          True
        </span>
      );
    } else if (status === 'False') {
      return (
        <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-red-100 text-red-800">
          False
        </span>
      );
    } else {
      return (
        <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-yellow-100 text-yellow-800">
          Unknown
        </span>
      );
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <BackLink href="/services">Back to Services</BackLink>
          <h1 className="text-2xl font-bold">{service.metadata.name}</h1>
          {!hasTargetClusters ? (
            <span className="inline-block px-3 py-1 text-sm font-medium text-center rounded-full bg-gray-100 text-gray-800">
              No Clusters
            </span>
          ) : totalServices === 0 ? (
            <span className="inline-block px-3 py-1 text-sm font-medium text-center rounded-full bg-gray-100 text-gray-800">
              No Services
            </span>
          ) : progressPercentage === 100 ? (
            <span className="inline-block px-3 py-1 text-sm font-medium text-center rounded-full bg-green-100 text-green-800">
              Ready
            </span>
          ) : (
            <span className="inline-block px-3 py-1 text-sm font-medium text-center rounded-full bg-yellow-100 text-yellow-800">
              {progressPercentage}% Complete
            </span>
          )}
        </div>
        <div className="flex space-x-3">
          <Button variant="danger" onClick={handleDeleteClick}>
            Delete Service
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Service Information</h2>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Name</h3>
                <p className="mt-1">{service.metadata.name}</p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Created</h3>
                <p className="mt-1">
                  {new Date(
                    service.metadata.creationTimestamp
                  ).toLocaleString()}
                </p>
              </div>
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">Priority</h3>
                <p className="mt-1">{service.spec.serviceSpec.priority}</p>
              </div>
            </div>
            <div>
              {service.spec.serviceSpec.syncMode && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-500">
                    Sync Mode
                  </h3>
                  <p className="mt-1">{service.spec.serviceSpec.syncMode}</p>
                </div>
              )}
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-500">
                  Stop on Conflict
                </h3>
                <p className="mt-1">
                  {service.spec.serviceSpec.stopOnConflict ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Service Templates */}
      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Service Templates</h2>
        </div>
        <div className="px-6 py-4">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Template
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Name
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Namespace
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {service.spec.serviceSpec.services.map((svc, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">
                      <Link
                        href={`/servicetemplates/${svc.template}`}
                        className="hover:underline"
                      >
                        {svc.template}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {svc.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {svc.namespace}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Button
                        variant="outline"
                        size="sm"
                        href={`/servicetemplates/${svc.template}`}
                      >
                        View Template
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Cluster Selector */}
      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Cluster Selector</h2>
        </div>
        <div className="px-6 py-4">
          {(service.spec.clusterSelector?.matchLabels ||
            service.spec.clusterSelector?.labelSelector?.matchLabels) && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Match Labels
              </h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(
                  service.spec.clusterSelector?.matchLabels ||
                    service.spec.clusterSelector?.labelSelector?.matchLabels ||
                    {}
                ).map(([key, value], index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                  >
                    {key}: {value}
                  </span>
                ))}
              </div>
            </div>
          )}

          {service.spec.clusterSelector?.labelSelector?.matchExpressions &&
            service.spec.clusterSelector.labelSelector.matchExpressions.length >
              0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Match Expressions
                </h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Key
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Operator
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Values
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {service.spec.clusterSelector.labelSelector.matchExpressions.map(
                        (expr, index) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {expr.key}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {expr.operator}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {expr.values ? expr.values.join(', ') : '-'}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
        </div>
      </div>

      {/* Conditions */}
      {statusConditions.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-medium">Status Conditions</h2>
          </div>
          <div className="px-6 py-4">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Type
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Last Transition
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Reason
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Message
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {statusConditions.map((condition, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {condition.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {getStatusBadge(condition.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(
                          condition.lastTransitionTime
                        ).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {condition.reason || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {condition.message || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Label Matching Diagnostic */}
      <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Label Matching Diagnostic</h2>
        </div>
        <div className="px-6 py-4">
          <p className="text-sm text-gray-600 mb-4">
            This section helps diagnose why clusters might not be matching with
            this service. Clusters must have ALL labels specified in the
            service's label selector.
          </p>

          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Service Label Selector
            </h3>
            {service?.spec?.clusterSelector?.matchLabels ||
            service?.spec?.clusterSelector?.labelSelector?.matchLabels ? (
              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(
                  service?.spec?.clusterSelector?.matchLabels ||
                    service?.spec?.clusterSelector?.labelSelector
                      ?.matchLabels ||
                    {}
                ).map(([key, value], index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                  >
                    {key}: {value}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-red-600">
                No label selectors defined!
              </p>
            )}
          </div>

          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Available Clusters and Their Labels
            </h3>
            {clusters.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Cluster
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Labels
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Matches?
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Missing Labels
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {clusters.map((cluster, index) => {
                      const clusterLabels =
                        cluster.spec?.config?.clusterLabels || {};
                      const isMatching = matchingClusters.some(
                        (mc) => mc.metadata.name === cluster.metadata.name
                      );

                      // Calculate missing labels if we have matchLabels defined
                      const missingLabels: string[] = [];
                      const matchLabels =
                        service?.spec?.clusterSelector?.matchLabels ||
                        service?.spec?.clusterSelector?.labelSelector
                          ?.matchLabels ||
                        {};

                      Object.entries(matchLabels).forEach(([key, value]) => {
                        if (clusterLabels[key] !== value) {
                          missingLabels.push(`${key}=${value}`);
                        }
                      });

                      return (
                        <tr
                          key={index}
                          className={isMatching ? 'bg-green-50' : ''}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Link
                              href={`/clusters/${cluster.metadata.name}`}
                              className="text-blue-600 hover:text-blue-800 font-medium"
                            >
                              {cluster.metadata.name}
                            </Link>
                          </td>
                          <td className="px-6 py-4">
                            {Object.keys(clusterLabels).length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {Object.entries(clusterLabels).map(
                                  ([key, value], labelIndex) => (
                                    <span
                                      key={labelIndex}
                                      className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-800"
                                    >
                                      {key}={value}
                                    </span>
                                  )
                                )}
                              </div>
                            ) : (
                              <span className="text-gray-500">No labels</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {isMatching ? (
                              <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-green-100 text-green-800">
                                Yes
                              </span>
                            ) : (
                              <span className="inline-block px-2.5 py-1 text-xs font-medium text-center rounded-full bg-red-100 text-red-800">
                                No
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {missingLabels.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {missingLabels.map((label, labelIndex) => (
                                  <span
                                    key={labelIndex}
                                    className="px-2 py-0.5 text-xs rounded-full bg-red-50 text-red-700 border border-red-100"
                                  >
                                    {label}
                                  </span>
                                ))}
                              </div>
                            ) : isMatching ? (
                              <span className="text-green-500">None</span>
                            ) : (
                              <span className="text-gray-500">
                                None (check for other issues)
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No clusters available</p>
            )}
          </div>
        </div>
      </div>

      {/* Target Clusters */}
      {service.status?.services && service.status.services.length > 0 && (
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-medium">Target Clusters</h2>
          </div>
          <div className="p-6">
            <div className="grid gap-4">
              {service.status.services.map((cluster, index) => {
                const clusterConditions = cluster.conditions || [];

                // Count ready conditions and total conditions
                const totalConditions = clusterConditions.length;
                const readyConditions = clusterConditions.filter(
                  (condition) => condition.status === 'True'
                ).length;

                // Calculate progress percentage
                const progressPercentage =
                  totalConditions > 0
                    ? Math.round((readyConditions / totalConditions) * 100)
                    : 0;

                // Check if all conditions are ready
                const allConditionsReady =
                  totalConditions > 0 && readyConditions === totalConditions;

                // Track if expanded
                const isExpanded =
                  expandedClusters[cluster.clusterName] || false;

                return (
                  <div key={index} className="bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between p-4">
                      <div className="flex items-center space-x-4">
                        <Link
                          href={`/clusters/${cluster.clusterName}`}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {cluster.clusterName}
                        </Link>
                        <span className="text-sm text-gray-500">
                          {cluster.clusterNamespace || '-'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        {totalConditions === 0 ? (
                          <span className="inline-block px-3 py-1 text-sm font-medium text-center rounded-full bg-gray-100 text-gray-800">
                            No Services
                          </span>
                        ) : allConditionsReady ? (
                          <span className="inline-block px-3 py-1 text-sm font-medium text-center rounded-full bg-green-100 text-green-800">
                            Ready
                          </span>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <span className="inline-block px-3 py-1 text-sm font-medium text-center rounded-full bg-yellow-100 text-yellow-800">
                              {progressPercentage}% Complete ({readyConditions}/
                              {totalConditions})
                            </span>
                          </div>
                        )}
                        <button
                          onClick={() =>
                            toggleClusterExpanded(cluster.clusterName)
                          }
                          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          <svg
                            className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {isExpanded && (
                      <div className="px-4 pb-4 border-t border-gray-200">
                        <div className="mt-4">
                          <h3 className="text-sm font-medium text-gray-900 mb-2">
                            Cluster Conditions:
                          </h3>
                          <div className="space-y-2">
                            {clusterConditions.map((condition, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between bg-white p-3 rounded-lg"
                              >
                                <span className="text-sm text-gray-600">
                                  {condition.type}
                                </span>
                                <div className="flex items-center space-x-2">
                                  <span
                                    className={`inline-block px-2.5 py-0.5 text-xs font-medium text-center rounded-full ${
                                      condition.status === 'True'
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                    }`}
                                  >
                                    {condition.status}
                                  </span>
                                  {condition.reason && (
                                    <span className="text-xs text-gray-500">
                                      ({condition.reason})
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <DeleteModal
          isOpen={deleteModalOpen}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          isProcessing={isDeleting}
          title="Delete Service"
          resourceName={service?.metadata.name || name}
          resourceType="Multi-Cluster Service"
          warning="This will remove the service from all target clusters and cannot be undone."
          error={deleteError}
        />
      )}
    </div>
  );
}
