'use client';

import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import IconButton from '@/components/ui/IconButton';
import Select from '@/components/ui/Select';
import { BookOpen, Download, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Addon {
  title: string;
  type: string;
  link: string;
  logo: string;
  tags: string[];
  support_type: string;
  description: string;
  appDir: string;
  version?: string;
}

export default function AddonsPage() {
  const router = useRouter();
  const [addons, setAddons] = useState<Addon[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedSupportType, setSelectedSupportType] = useState<string>('all');
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [availableSupportTypes, setAvailableSupportTypes] = useState<string[]>(
    []
  );
  const [installingAddon, setInstallingAddon] = useState<string | null>(null);
  const [addonVersions, setAddonVersions] = useState<Record<string, string>>(
    {}
  );
  const [loadingVersions, setLoadingVersions] = useState<
    Record<string, boolean>
  >({});

  const fetchAddons = async () => {
    try {
      setError(null);
      const response = await fetch(
        'https://catalog.k0rdent.io/latest/fetched_metadata.json'
      );
      if (!response.ok) {
        throw new Error('Failed to fetch addons from catalog');
      }
      const data = await response.json();

      // Filter out infrastructure items and only keep addons
      const addonsData = data.filter((item: Addon) => !item.type);
      setAddons(addonsData);

      // Extract unique tags and support types
      const tags = new Set<string>();
      const supportTypes = new Set<string>();
      addonsData.forEach((addon: Addon) => {
        addon.tags.forEach((tag) => tags.add(tag));
        supportTypes.add(addon.support_type);
      });
      setAvailableTags(Array.from(tags).sort());
      setAvailableSupportTypes(Array.from(supportTypes).sort());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAddons();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setError(null);
    fetchAddons();
  };

  const filteredAddons = addons
    .filter((addon) => {
      const matchesSearch =
        searchTerm === '' ||
        addon.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        addon.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((tag) => addon.tags.includes(tag));
      const matchesSupportType =
        selectedSupportType === 'all' ||
        addon.support_type === selectedSupportType;
      return matchesSearch && matchesTags && matchesSupportType;
    })
    .sort((a, b) => a.title.localeCompare(b.title));

  const supportTypeOptions = [
    { value: 'all', label: 'All Support Types' },
    ...availableSupportTypes.map((type) => ({ value: type, label: type }))
  ];

  // Function to fetch version from st-charts.yaml
  const fetchAddonVersion = async (addon: Addon) => {
    if (addonVersions[addon.appDir] || loadingVersions[addon.appDir]) return;

    setLoadingVersions((prev) => ({ ...prev, [addon.appDir]: true }));
    try {
      // Fetch the st-charts.yaml file from the catalog repository
      const response = await fetch(
        `https://raw.githubusercontent.com/k0rdent/catalog/main/apps/${addon.appDir}/charts/st-charts.yaml`
      );
      if (!response.ok) {
        console.warn(
          `No st-charts.yaml found for ${addon.title}, trying to fetch from documentation...`
        );
        // Fallback to documentation if st-charts.yaml doesn't exist
        const docResponse = await fetch(
          `https://catalog.k0rdent.io/latest${addon.link.replace(/^\./, '')}`
        );
        if (!docResponse.ok)
          throw new Error('Failed to fetch version from both sources');

        const docText = await docResponse.text();
        const docVersionMatch = docText.match(/--version\s*(?:=)?\s*([0-9.]+)/);
        if (docVersionMatch) {
          console.log(
            `Found version for ${addon.title} in documentation: ${docVersionMatch[1]}`
          );
          setAddonVersions((prev) => ({
            ...prev,
            [addon.appDir]: docVersionMatch[1]
          }));
          return;
        }
        throw new Error('Version not found in documentation');
      }

      const text = await response.text();
      console.log(`Fetched st-charts.yaml for ${addon.title}:`, text);

      // Try different patterns to find the version
      const patterns = [
        /version:\s*([0-9.]+)/, // Simple version: 1.2.3
        /version:\s*['"]?([0-9.]+)['"]?/, // Version with quotes: "1.2.3"
        /chartVersion:\s*([0-9.]+)/, // chartVersion: 1.2.3
        /chartVersion:\s*['"]?([0-9.]+)['"]?/, // chartVersion with quotes
        /--version\s*(?:=)?\s*([0-9.]+)/, // Helm command style
        /appVersion:\s*['"]?([0-9.]+)['"]?/ // appVersion: 1.2.3
      ];

      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
          console.log(
            `Found version for ${addon.title} using pattern ${pattern}: ${match[1]}`
          );
          setAddonVersions((prev) => ({ ...prev, [addon.appDir]: match[1] }));
          return;
        }
      }

      // If no version found in st-charts.yaml, try to find it in the documentation
      console.warn(
        `No version found in st-charts.yaml for ${addon.title}, trying documentation...`
      );
      const docResponse = await fetch(
        `https://catalog.k0rdent.io/latest${addon.link.replace(/^\./, '')}`
      );
      if (docResponse.ok) {
        const docText = await docResponse.text();
        const docVersionMatch = docText.match(/--version\s*(?:=)?\s*([0-9.]+)/);
        if (docVersionMatch) {
          console.log(
            `Found version for ${addon.title} in documentation: ${docVersionMatch[1]}`
          );
          setAddonVersions((prev) => ({
            ...prev,
            [addon.appDir]: docVersionMatch[1]
          }));
          return;
        }
      }

      console.warn(
        `Could not find version for ${addon.title} in either source`
      );
    } catch (error) {
      console.error(`Failed to fetch version for ${addon.title}:`, error);
    } finally {
      setLoadingVersions((prev) => ({ ...prev, [addon.appDir]: false }));
    }
  };

  // Debug logging for version fetching
  useEffect(() => {
    const debugVersions = async () => {
      console.log('Current addon versions:', addonVersions);
      console.log('Loading states:', loadingVersions);

      // Test fetch for ArangoDB specifically
      const arangoAddon = addons.find((a) => a.appDir === 'arangodb');
      if (arangoAddon) {
        console.log('Fetching ArangoDB version...');
        const response = await fetch(
          `https://catalog.k0rdent.io/latest${arangoAddon.link.replace(/^\./, '')}`
        );
        const text = await response.text();
        console.log('ArangoDB page content:', text);
        const versionMatch = text.match(/--version\s*(?:=)?\s*([0-9.]+)/);
        console.log('Version match:', versionMatch);
      }
    };

    debugVersions();
  }, [addons, addonVersions, loadingVersions]);

  // Fetch versions for all addons when the page loads
  useEffect(() => {
    if (addons.length > 0) {
      console.log('Fetching versions for all addons...');
      addons.forEach((addon) => {
        if (!addonVersions[addon.appDir] && !loadingVersions[addon.appDir]) {
          console.log(`Fetching version for ${addon.title}...`);
          fetchAddonVersion(addon);
        }
      });
    }
  }, [addons]);

  const handleInstall = (addon: Addon) => {
    console.log('Installing addon:', addon.title);
    console.log('Current version:', addonVersions[addon.appDir]);

    // Create URL with pre-filled form data
    const params = new URLSearchParams({
      name: `${addon.appDir}-template`,
      catalogUrl: `https://catalog.k0rdent.io/latest${addon.link.replace(/^\./, '')}`,
      description: addon.description,
      helmRepo: 'k0rdent-catalog',
      chartVersion: addonVersions[addon.appDir] || ''
    });

    console.log(
      'Redirecting with params:',
      Object.fromEntries(params.entries())
    );

    // Redirect to the service template creation form
    router.push(`/create/servicetemplate?${params.toString()}`);
  };

  const columns: Column<Addon>[] = [
    {
      header: 'Addon',
      key: 'title',
      cell: (row: Addon) => (
        <div className="flex items-center gap-3">
          <img
            src={
              row.logo.startsWith('./')
                ? `https://raw.githubusercontent.com/k0rdent/catalog/refs/heads/main/apps/${row.appDir}/assets/${row.logo.split('/').pop()}`
                : row.logo
            }
            alt={`${row.title} logo`}
            className="w-8 h-8 object-contain"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src =
                'https://raw.githubusercontent.com/k0rdent/catalog/refs/heads/main/apps/placeholder/assets/placeholder.svg';
            }}
          />
          <div>
            <div className="font-medium">{row.title}</div>
            <div className="text-sm text-gray-500">{row.support_type}</div>
          </div>
        </div>
      )
    },
    {
      header: 'Version',
      key: 'version',
      cell: (row: Addon) => (
        <div className="flex items-center gap-2">
          {loadingVersions[row.appDir] ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          ) : addonVersions[row.appDir] ? (
            <span className="px-2 py-1 text-sm bg-gray-100 rounded-full">
              {addonVersions[row.appDir]}
            </span>
          ) : (
            <span className="text-sm text-gray-400">-</span>
          )}
        </div>
      )
    },
    {
      header: 'Description',
      key: 'description',
      cell: (row: Addon) => row.description
    },
    {
      header: 'Categories',
      key: 'tags',
      cell: (row: Addon) => (
        <div className="flex flex-wrap gap-1">
          {row.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800"
            >
              {tag}
            </span>
          ))}
        </div>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      cell: (row: Addon) => (
        <div className="flex gap-2">
          <IconButton
            icon={<BookOpen className="h-4 w-4" />}
            label="View Documentation"
            tooltip="View Documentation"
            variant="primary"
            onClick={() =>
              window.open(
                `https://catalog.k0rdent.io/latest${row.link.replace(/^\./, '')}`,
                '_blank'
              )
            }
          />
          <IconButton
            icon={<Download className="h-4 w-4" />}
            label="Add Template"
            tooltip={
              addonVersions[row.appDir]
                ? 'Add Template'
                : 'Version not available'
            }
            variant="primary"
            onClick={() => handleInstall(row)}
            disabled={!addonVersions[row.appDir]}
            className={
              !addonVersions[row.appDir] ? 'opacity-50 cursor-not-allowed' : ''
            }
          />
        </div>
      )
    }
  ];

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
        <div>
          <h1 className="text-2xl font-bold">Addons Catalog</h1>
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={refreshing}
            isLoading={refreshing}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            aria-label="Refresh addons"
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        {/* Filters */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row gap-4 md:items-center">
          <div className="md:flex-1">
            <input
              type="text"
              placeholder="Search addons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 w-full"
            />
          </div>
          <div className="min-w-[200px]">
            <Select
              value={selectedSupportType}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setSelectedSupportType(e.target.value)
              }
              options={supportTypeOptions}
              aria-label="Filter by support type"
            />
          </div>
        </div>

        {/* Category filters */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSelectedTags((prev) =>
                    prev.includes(tag)
                      ? prev.filter((t) => t !== tag)
                      : [...prev, tag]
                  );
                }}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  selectedTags.includes(tag)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          data={filteredAddons}
          columns={columns}
          keyExtractor={(addon) => addon.title}
          emptyState={{
            title: 'No Addons Found',
            description:
              'No addons match your current filters. Try adjusting your search or filter criteria.',
            actionLink: '#',
            actionText: 'Clear Filters'
          }}
        />
      </div>
    </div>
  );
}
