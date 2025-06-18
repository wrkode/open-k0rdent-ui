import ProviderIcon from '@/components/clusters/ProviderIcon';
import ActionCard from '@/components/dashboard/ActionCard';
import ClusterMap from '@/components/dashboard/ClusterMap';
import ResourceList from '@/components/dashboard/ResourceList';
import StatTile, { ResourceLinks } from '@/components/dashboard/StatTile';
import StatusCard, {
  ActionButton,
  ItemList,
  StatDisplay
} from '@/components/dashboard/StatusCard';
import SystemHealthIndicator, {
  SystemHealthStatus
} from '@/components/dashboard/SystemHealthIndicator';
import { type ClusterDeployment, type ClusterTemplate } from '@/lib/k8s-client';
import { k8sCustomObjectsClient } from '@/lib/kubernetes.server';
import { Boxes, FileCode2, MapPin, Plus } from 'lucide-react';
import Link from 'next/link';

function formatRefreshTime(date: Date | null) {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(date);
}

function getSystemHealth(clusters: ClusterDeployment[]): {
  status: SystemHealthStatus;
  message: string;
} {
  const allClustersReady = clusters.every((c) =>
    c.status?.conditions?.some(
      (cond) => cond.type === 'Ready' && cond.status === 'True'
    )
  );
  if (allClustersReady) {
    return { status: 'healthy', message: 'All systems operational' };
  } else if (
    clusters.some((c) =>
      c.status?.conditions?.some(
        (cond) => cond.type === 'Ready' && cond.status === 'True'
      )
    )
  ) {
    return { status: 'warning', message: 'Some clusters require attention' };
  } else {
    return { status: 'error', message: 'Critical system issues detected' };
  }
}

export default async function Dashboard() {
  let clusters: ClusterDeployment[] = [];
  let templates: ClusterTemplate[] = [];
  let services: any[] = [];
  let serviceTemplates: any[] = [];
  let k0rdentVersion: string = 'Unknown';
  let error: string | null = null;
  let lastRefreshed: Date | null = new Date();
  let systemHealth: { status: SystemHealthStatus; message: string } = {
    status: 'checking',
    message: 'Checking system health...'
  };

  try {
    // Fetch all data in parallel
    const [
      clustersRes,
      templatesRes,
      servicesRes,
      serviceTemplatesRes,
      managementRes
    ] = await Promise.all([
      await k8sCustomObjectsClient.listNamespacedCustomObject({
        plural: 'clusterdeployments',
        group: 'k0rdent.mirantis.com',
        version: 'v1beta1',
        namespace: 'kcm-system'
      }),
      await k8sCustomObjectsClient.listNamespacedCustomObject({
        plural: 'clustertemplates',
        group: 'k0rdent.mirantis.com',
        version: 'v1alpha1',
        namespace: 'kcm-system'
      }),
      await k8sCustomObjectsClient.listClusterCustomObject({
        plural: 'multiclusterservices',
        group: 'k0rdent.mirantis.com',
        version: 'v1beta1'
      }),
      await k8sCustomObjectsClient.listNamespacedCustomObject({
        plural: 'servicetemplates',
        group: 'k0rdent.mirantis.com',
        version: 'v1beta1',
        namespace: 'kcm-system'
      }),
      (async () => {
        try {
          const managements =
            await k8sCustomObjectsClient.listCustomObjectForAllNamespaces({
              group: 'k0rdent.mirantis.com',
              version: 'v1beta1',
              plural: 'managements'
            });

          return { items: managements.body?.items ?? [] };
        } catch (err: any) {
          if (err?.response?.status === 404) {
            return { items: [] };
          }
          throw err;
        }
      })()
    ]);

    clusters = clustersRes.items || [];
    templates = templatesRes.items || [];
    services = servicesRes.items || [];
    serviceTemplates = serviceTemplatesRes.items || [];

    // Management version
    const management = managementRes.items?.[0];
    if (management?.status?.release || management?.spec?.release) {
      const rawVersion = management.status?.release || management.spec?.release;
      k0rdentVersion = typeof rawVersion === 'string' ? rawVersion : 'Unknown';
    }
    lastRefreshed = new Date();
    systemHealth = getSystemHealth(clusters);
  } catch (err: any) {
    error = err instanceof Error ? err.message : 'An error occurred';
    systemHealth = {
      status: 'error',
      message: 'Failed to fetch system status'
    };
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
    ready: clusters.filter((c) =>
      c.status?.conditions?.some(
        (cond) => cond.type === 'Ready' && cond.status === 'True'
      )
    ).length,
    pending: clusters.filter(
      (c) =>
        !c.status?.conditions?.some(
          (cond) => cond.type === 'Ready' && cond.status === 'True'
        )
    ).length,
    total: clusters.length
  };

  // Map data for ItemList and ResourceList
  const clusterTemplateItems = templates.map((template) => ({
    name: template.metadata.name,
    link: `/clustertemplates/${template.metadata.name}`
  }));
  const serviceItems = services.map((service) => ({
    name: service.metadata.name,
    link: `/services/${service.metadata.name}`
  }));
  const serviceTemplateItems = serviceTemplates.map((template) => ({
    name: template.metadata.name,
    link: `/servicetemplates/${template.metadata.name}`
  }));
  const recentClusterItems = clusters.map((cluster) => ({
    id: cluster.metadata.name,
    title: cluster.metadata.name,
    subtitle: `Created ${new Date(cluster.metadata.creationTimestamp).toLocaleDateString()}`,
    icon: <ProviderIcon templateName={cluster.spec.template} size={32} />,
    status: {
      label: cluster.status?.conditions?.some(
        (c) => c.type === 'Ready' && c.status === 'True'
      )
        ? 'Ready'
        : 'Pending',
      isPositive: !!cluster.status?.conditions?.some(
        (c) => c.type === 'Ready' && c.status === 'True'
      )
    },
    link: `/clusters/${cluster.metadata.name}`
  }));

  return (
    <div className="p-6">
      {/* Header with system status */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">
              Last updated: {formatRefreshTime(lastRefreshed)}
            </div>
            <SystemHealthIndicator
              status={systemHealth.status}
              message={systemHealth.message}
            />
          </div>
        </div>
      </div>
      {/* Cluster Map Section */}
      <div className="mb-6">
        {clusters.length > 0 ? (
          <ClusterMap clusters={clusters} />
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-semibold">Cluster Deployment Map</h2>
            </div>
            <div className="p-6 h-80 bg-gray-50 flex flex-col items-center justify-center text-center">
              <MapPin className="h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No Clusters Deployed
              </h3>
              <p className="text-gray-500 mb-4">
                Create your first cluster to see it on the world map
              </p>
              <Link
                href="/clusters/create"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                Create Cluster
              </Link>
            </div>
          </div>
        )}
      </div>
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {/* Clusters summary */}
        <StatusCard
          title="Clusters"
          borderColor="border-blue-500"
          viewAllLink="/clusters"
          viewAllColor="text-blue-600"
        >
          <div className="flex items-center justify-between">
            <StatDisplay
              value={clusterStats.total}
              label="Total"
              color="text-blue-600"
            />
            <StatDisplay
              value={clusterStats.ready}
              label="Ready"
              color="text-green-600"
            />
            <StatDisplay
              value={clusterStats.pending}
              label="Pending"
              color="text-yellow-600"
            />
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full"
                style={{
                  width:
                    clusterStats.total > 0
                      ? `${(clusterStats.ready / clusterStats.total) * 100}%`
                      : '0%'
                }}
              ></div>
            </div>
            <div className="text-xs text-gray-500 mt-1 text-center">
              {clusterStats.total > 0
                ? `${Math.round((clusterStats.ready / clusterStats.total) * 100)}% healthy`
                : 'No clusters deployed'}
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
            <StatDisplay
              value={templates.length}
              label="Available"
              color="text-indigo-600"
            />
          </div>
          <ItemList
            items={clusterTemplateItems}
            emptyMessage="No templates available"
            viewLinkColor="text-indigo-600"
          />
          <ActionButton
            label="Create Template"
            link="/clustertemplates/create"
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
            <StatDisplay
              value={services.length}
              label="Deployed"
              color="text-purple-600"
            />
          </div>
          <ItemList
            items={serviceItems}
            emptyMessage="No services deployed"
            viewLinkColor="text-purple-600"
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
            <StatDisplay
              value={serviceTemplates.length}
              label="Available"
              color="text-pink-600"
            />
          </div>
          <ItemList
            items={serviceTemplateItems}
            emptyMessage="No service templates available"
            viewLinkColor="text-pink-600"
          />
          <ActionButton
            label="Create Template"
            link="/servicetemplates/create"
            bgColor="bg-pink-100"
            textColor="text-pink-700"
          />
        </StatusCard>
      </div>
      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ActionCard
            title="Create Cluster"
            href="/clusters/create"
            gradientFrom="blue-50"
            gradientTo="blue-100"
            borderColor="blue-200"
            textColor="text-blue-700"
            icon={<Plus className="h-8 w-8" />}
          />
          <ActionCard
            title="Cluster Templates"
            href="/clustertemplates"
            gradientFrom="indigo-50"
            gradientTo="indigo-100"
            borderColor="indigo-200"
            textColor="text-indigo-700"
            icon={<FileCode2 className="h-8 w-8" />}
          />
          <ActionCard
            title="Services"
            href="/services"
            gradientFrom="purple-50"
            gradientTo="purple-100"
            borderColor="purple-200"
            textColor="text-purple-700"
            icon={<Boxes className="h-8 w-8" />}
          />
          <ActionCard
            title="Service Templates"
            href="/servicetemplates"
            gradientFrom="pink-50"
            gradientTo="pink-100"
            borderColor="pink-200"
            textColor="text-pink-700"
            icon={<FileCode2 className="h-8 w-8" />}
          />
        </div>
      </div>
      {/* Latest Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latest clusters */}
        <ResourceList
          title="Recent Clusters"
          items={recentClusterItems}
          maxItems={4}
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
              <StatTile
                title="Service Templates"
                value={serviceTemplates.length}
              />
              <StatTile title="Clusters" value={clusters.length} />
              <StatTile title="Services" value={services.length} />
              <StatTile
                title="Health"
                value={
                  systemHealth.status === 'healthy'
                    ? 'Good'
                    : systemHealth.status === 'warning'
                      ? 'Warning'
                      : 'Alert'
                }
                valueColor={
                  systemHealth.status === 'healthy'
                    ? 'text-green-600 dark:text-green-400'
                    : systemHealth.status === 'warning'
                      ? 'text-yellow-600 dark:text-yellow-400'
                      : 'text-red-600 dark:text-red-400'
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
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  ),
                  label: 'Documentation'
                },
                {
                  href: 'https://github.com/mirantis-field/open-k0rdent-ui',
                  icon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                      />
                    </svg>
                  ),
                  label: 'GitHub Repository'
                },
                {
                  href: 'https://docs.k0smotron.io/stable/commercial-support/',
                  icon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                      />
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
