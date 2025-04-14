'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MultiClusterService } from '@/lib/k8s-client';

export default function ServicesPage() {
  const [services, setServices] = useState<MultiClusterService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch('/api/services');
        if (!response.ok) {
          throw new Error('Failed to fetch MultiClusterServices. Please make sure k0rdent and all related CRDs are installed.');
        }
        const data = await response.json();
        setServices(data.items || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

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
        <h1 className="text-2xl font-bold">Multi-Cluster Services</h1>
        <Link
          href="/create/service"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create Service
        </Link>
      </div>

      {services.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <h2 className="text-lg font-medium text-gray-900 mb-2">No Services</h2>
          <p className="text-gray-600 mb-4">
            There are no multi-cluster services available. Create a new service to get started.
          </p>
          <Link
            href="/create/service"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Create Service
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service Templates
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Label Selector
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Clusters
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {services.map((service) => {
                const statusConditions = service.status?.conditions || [];
                const isReady = statusConditions.some(
                  condition => condition.type === 'Ready' && condition.status === 'True'
                );
                const targetClusters = service.status?.services || [];
                
                return (
                  <tr key={service.metadata.name} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link 
                        href={`/services/${service.metadata.name}`}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        {service.metadata.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {service.spec.serviceSpec.services.map(s => s.template).join(', ')}
                    </td>
                    <td className="px-6 py-4">
                      {(service.spec.clusterSelector?.matchLabels || service.spec.clusterSelector?.labelSelector?.matchLabels) ? (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(service.spec.clusterSelector?.matchLabels || 
                                         service.spec.clusterSelector?.labelSelector?.matchLabels || {}).map(([key, value], index) => (
                            <span key={index} className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                              {key}={value}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">No label selectors</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isReady ? (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Ready
                        </span>
                      ) : (
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          In Progress
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {targetClusters.length} clusters
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <Link
                          href={`/services/${service.metadata.name}`}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
} 