'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClusterDeployment, ClusterTemplate } from '@/lib/k8s-client';
import SystemHealthIndicator, { SystemHealthStatus } from '@/components/dashboard/SystemHealthIndicator';
import StatusCard, { StatDisplay, ItemList, ActionButton } from '@/components/dashboard/StatusCard';
import ActionCard from '@/components/dashboard/ActionCard';
import ResourceList from '@/components/dashboard/ResourceList';
import StatTile, { ResourceLinks } from '@/components/dashboard/StatTile';
import ClusterMap from '@/components/dashboard/ClusterMap';
import ProviderIcon from '@/components/clusters/ProviderIcon';

// Default refresh interval in milliseconds (30 seconds)
const REFRESH_INTERVAL = 30000;

export default function Dashboard() {
  const [clusters, setClusters] = useState<ClusterDeployment[]>([]);
  const [templates, setTemplates] = useState<ClusterTemplate[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [serviceTemplates, setServiceTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [k0rdentVersion, setK0rdentVersion] = useState<string>('Unknown');
  const [systemHealth, setSystemHealth] = useState<{status: SystemHealthStatus, message: string}>({
    status: 'checking',
    message: 'Checking system health...'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Set refreshing state if data was previously loaded
        if (!loading) {
          setRefreshing(true);
        }

        const data = await Promise.all([
          fetch('/api/clusters'),
          fetch('/api/clustertemplates'),
          fetch('/api/services'),
          fetch('/api/servicetemplates'),
          fetch('/api/management'),
        ]).then(async ([clustersResponse, templatesResponse, servicesResponse, serviceTemplatesResponse, managementResponse]) => {
          // Check if all responses are ok
          if (!clustersResponse.ok || !templatesResponse.ok || !servicesResponse.ok || !serviceTemplatesResponse.ok) {
            return null;
          }
          
          const clusters = await clustersResponse.json();
          const templates = await templatesResponse.json();
          const services = await servicesResponse.json();
          const serviceTemplates = await serviceTemplatesResponse.json();
          
          // Get k0rdent version if available
          let k0rdentVersion = 'Unknown';
          if (managementResponse.ok) {
            const managementData = await managementResponse.json();
            k0rdentVersion = managementData.version || 'Unknown';
          }
          
          return {
            clusters: clusters.items || [],
            templates: templates.items || [],
            services: services.items || [],
            serviceTemplates: serviceTemplates.items || [],
            k0rdentVersion
          };
        }).catch(() => null);
        
        if (data === null) {
          throw new Error('Failed to fetch data. Please make sure k0rdent and all related CRDs are installed.');
        }
        
        setClusters(data.clusters);
        setTemplates(data.templates);
        setServices(data.services);
        setServiceTemplates(data.serviceTemplates);
        setK0rdentVersion(data.k0rdentVersion);
        setLastRefreshed(new Date());

        // Set system health status
        const allClustersReady = (data.clusters || []).every(
          (c: ClusterDeployment) => c.status?.conditions?.some(cond => cond.type === 'Ready' && cond.status === 'True')
        );
        
        if (allClustersReady) {
          setSystemHealth({
            status: 'healthy',
            message: 'All systems operational'
          });
        } else if ((data.clusters || []).some(
          (c: ClusterDeployment) => c.status?.conditions?.some(cond => cond.type === 'Ready' && cond.status === 'True')
        )) {
          setSystemHealth({
            status: 'warning',
            message: 'Some clusters require attention'
          });
        } else {
          setSystemHealth({
            status: 'error',
            message: 'Critical system issues detected'
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setSystemHealth({
          status: 'error',
          message: 'Failed to fetch system status'
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

    fetchData();

    // Set up polling to refresh data based on the configured interval
    const intervalId = setInterval(fetchData, REFRESH_INTERVAL);
    return () => clearInterval(intervalId);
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

  // Count clusters by status
  const clusterStats = {
    ready: clusters.filter(c => 
      c.status?.conditions?.some(cond => cond.type === 'Ready' && cond.status === 'True')
    ).length,
    pending: clusters.filter(c => 
      !c.status?.conditions?.some(cond => cond.type === 'Ready' && cond.status === 'True')
    ).length,
    total: clusters.length
  };

  // Format last refreshed time
  const formatRefreshTime = (date: Date | null) => {
    if (!date) return '';
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  return (
    <div className="space-y-8">
      {/* Header with system status */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">k0rdent Dashboard</h1>
            <p className="text-gray-500 mt-1">Multi-cluster Kubernetes Management</p>
          </div>
          <div className="flex items-center gap-4">
            {refreshing && (
              <div className="flex items-center gap-2 text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                <span className="text-sm">Refreshing...</span>
              </div>
            )}
            {lastRefreshed && !refreshing && (
              <div className="text-sm text-gray-500">
                Last updated: {formatRefreshTime(lastRefreshed)}
              </div>
            )}
            <SystemHealthIndicator status={systemHealth.status} message={systemHealth.message} />
          </div>
        </div>
      </div>
      
      {/* Cluster Map Section */}
     {/*  {clusters.length > 0 ? (
        <ClusterMap clusters={clusters} />
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold">Cluster Deployment Map</h2>
          </div>
          <div className="p-6 h-80 bg-gray-50 flex flex-col items-center justify-center text-center">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-16 w-16 text-gray-400 mb-4" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1} 
                d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Clusters Deployed</h3>
            <p className="text-gray-500 mb-4">Create your first cluster to see it on the world map</p>
            <Link 
              href="/clusters/create" 
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Create Cluster
            </Link>
          </div>
        </div>
      )} */}
      
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Clusters summary */}
        <StatusCard 
          title="Clusters" 
          borderColor="border-blue-500" 
          viewAllLink="/clusters" 
          viewAllColor="text-blue-600"
        >
          <div className="flex items-center justify-between">
            <StatDisplay value={clusterStats.total} label="Total" color="text-blue-600" />
            <StatDisplay value={clusterStats.ready} label="Ready" color="text-green-600" />
            <StatDisplay value={clusterStats.pending} label="Pending" color="text-yellow-600" />
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div className="bg-blue-600 h-2.5 rounded-full" style={{ 
                width: clusterStats.total > 0 ? `${(clusterStats.ready / clusterStats.total) * 100}%` : '0%' 
              }}></div>
            </div>
            <div className="text-xs text-gray-500 mt-1 text-center">
              {clusterStats.total > 0 ? 
                `${Math.round((clusterStats.ready / clusterStats.total) * 100)}% healthy` : 
                'No clusters deployed'}
            </div>
          </div>
        </StatusCard>
        
        {/* Cluster Templates summary */}
        <StatusCard 
          title="Cluster Templates" 
          borderColor="border-indigo-500" 
          viewAllLink="/clustertemplates" 
          viewAllColor="text-indigo-600"
        >
          <div className="flex items-center justify-center">
            <StatDisplay value={templates.length} label="Available" color="text-indigo-600" />
          </div>
          <ItemList 
            items={templates}
            emptyMessage="No templates available"
            viewLinkColor="text-indigo-600"
            renderItem={(template) => ({
              name: template.metadata.name,
              link: `/clustertemplates/${template.metadata.name}`
            })}
          />
          <ActionButton 
            label="Create Template" 
            link="/create/clustertemplate" 
            bgColor="bg-indigo-100" 
            textColor="text-indigo-700" 
          />
        </StatusCard>
        
        {/* Services summary */}
        <StatusCard 
          title="Services" 
          borderColor="border-purple-500" 
          viewAllLink="/services" 
          viewAllColor="text-purple-600"
        >
          <div className="flex items-center justify-center">
            <StatDisplay value={services.length} label="Deployed" color="text-purple-600" />
          </div>
          <ItemList 
            items={services}
            emptyMessage="No services deployed"
            viewLinkColor="text-purple-600"
            renderItem={(service) => ({
              name: service.metadata.name,
              link: `/services/${service.metadata.name}`
            })}
          />
          <ActionButton 
            label="Deploy Service" 
            link="/services/create" 
            bgColor="bg-purple-100" 
            textColor="text-purple-700" 
          />
        </StatusCard>

        {/* Service Templates summary */}
        <StatusCard 
          title="Service Templates" 
          borderColor="border-pink-500" 
          viewAllLink="/servicetemplates" 
          viewAllColor="text-pink-600"
        >
          <div className="flex items-center justify-center">
            <StatDisplay value={serviceTemplates.length} label="Available" color="text-pink-600" />
          </div>
          <ItemList 
            items={serviceTemplates}
            emptyMessage="No service templates available"
            viewLinkColor="text-pink-600"
            renderItem={(template) => ({
              name: template.metadata.name,
              link: `/servicetemplates/${template.metadata.name}`
            })}
          />
          <ActionButton 
            label="Create Template" 
            link="/create/servicetemplate" 
            bgColor="bg-pink-100" 
            textColor="text-pink-700" 
          />
        </StatusCard>
      </div>
      
      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <ActionCard
            title="Create Cluster"
            href="/clusters/create"
            gradientFrom="blue-50"
            gradientTo="blue-100"
            borderColor="blue-200"
            textColor="text-blue-700"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            }
          />
          <ActionCard
            title="Cluster Templates"
            href="/clustertemplates"
            gradientFrom="indigo-50"
            gradientTo="indigo-100"
            borderColor="indigo-200"
            textColor="text-indigo-700"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            }
          />
          <ActionCard
            title="Services"
            href="/services/create"
            gradientFrom="purple-50"
            gradientTo="purple-100"
            borderColor="purple-200"
            textColor="text-purple-700"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
          />
          <ActionCard
            title="Service Templates"
            href="/create/servicetemplate"
            gradientFrom="pink-50"
            gradientTo="pink-100"
            borderColor="pink-200"
            textColor="text-pink-700"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            }
          />
          <ActionCard
            title="Terminal"
            href="/terminal"
            gradientFrom="gray-50"
            gradientTo="gray-100"
            borderColor="gray-200"
            textColor="text-gray-700"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
          />
        </div>
      </div>
      
      {/* Latest Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest clusters */}
        <ResourceList
          title="Recent Clusters"
          items={clusters}
          maxItems={4}
          viewAllLink="/clusters"
          renderItem={(cluster) => ({
            id: cluster.metadata.name,
            title: cluster.metadata.name,
            subtitle: `Created ${new Date(cluster.metadata.creationTimestamp).toLocaleDateString()}`,
            icon: <ProviderIcon templateName={cluster.spec.template} size={32} />,
            status: {
              label: cluster.status?.conditions?.some(c => c.type === 'Ready' && c.status === 'True') 
                ? 'Ready' 
                : 'Pending',
              isPositive: !!cluster.status?.conditions?.some(c => c.type === 'Ready' && c.status === 'True')
            },
            link: `/clusters/${cluster.metadata.name}`
          })}
          emptyState={{
            message: 'No clusters deployed yet',
            action: {
              label: 'Create your first cluster',
              link: '/clusters/create'
            }
          }}
        />
        
        {/* System Info */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <h2 className="text-lg font-semibold">System Information</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <StatTile title="Cluster Templates" value={templates.length} />
              <StatTile title="Service Templates" value={serviceTemplates.length} />
              <StatTile title="Clusters" value={clusters.length} />
              <StatTile title="Services" value={services.length} />
              <StatTile 
                title="Health" 
                value={
                  systemHealth.status === 'healthy' ? 'Good' : 
                  systemHealth.status === 'warning' ? 'Warning' : 'Alert'
                }
                valueColor={
                  systemHealth.status === 'healthy' ? 'text-green-600 dark:text-green-400' : 
                  systemHealth.status === 'warning' ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'
                }
              />
              <StatTile 
                title="k0rdent Version" 
                value={k0rdentVersion}
                valueColor="text-blue-600 dark:text-blue-400" 
              />
            </div>
            
            <ResourceLinks 
              links={[
                {
                  href: 'https://docs.k0rdent.io',
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  ),
                  label: 'Documentation'
                },
                {
                  href: 'https://github.com/mirantis-field/open-k0rdent-ui',
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  ),
                  label: 'GitHub Repository'
                },
                {
                  href: 'https://docs.k0smotron.io/stable/commercial-support/',
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  ),
                  label: 'Support'
                }
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

