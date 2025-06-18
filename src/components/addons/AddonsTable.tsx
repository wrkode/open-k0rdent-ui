'use client';

import DataTable, { Column } from '@/components/ui/DataTable';
import IconButton from '@/components/ui/IconButton';
import Select from '@/components/ui/Select';
import { BookOpen, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Addon } from '../../app/addons/page';

interface AddonsTableProps {
  initialAddons: Addon[];
  availableTags: string[];
  availableSupportTypes: string[];
}

export function AddonsTable({
  initialAddons,
  availableTags,
  availableSupportTypes
}: AddonsTableProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedSupportType, setSelectedSupportType] = useState<string>('all');
  const [addonVersions, setAddonVersions] = useState<Record<string, string>>(
    () => {
      // Initialize with any versions present in initialAddons
      const initialVersions: Record<string, string> = {};
      initialAddons.forEach((addon) => {
        if (addon.version) {
          initialVersions[addon.appDir] = addon.version;
        }
      });
      return initialVersions;
    }
  );
  const [loadingVersions, setLoadingVersions] = useState<
    Record<string, boolean>
  >({});

  const filteredAddons = initialAddons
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

  const handleInstall = (addon: Addon) => {
    const params = new URLSearchParams({
      name: `${addon.appDir}-template`,
      catalogUrl: `https://catalog.k0rdent.io/latest${addon.link.replace(/^./, '')}`,
      description: addon.description,
      helmRepo: 'k0rdent-catalog',
      chartVersion: addonVersions[addon.appDir] || ''
    });
    router.push(`/servicetemplates/create?${params.toString()}`);
  };

  // Only fetch version client-side if missing from initial data
  useEffect(() => {
    async function fetchAddonVersion(addon: Addon) {
      setLoadingVersions((prev) => ({ ...prev, [addon.appDir]: true }));
      try {
        const response = await fetch(
          `https://raw.githubusercontent.com/k0rdent/catalog/main/apps/${addon.appDir}/charts/st-charts.yaml`
        );
        if (response.ok) {
          const text = await response.text();
          const patterns = [
            /version:\s*([0-9.]+)/,
            /version:\s*['"]?([0-9.]+)['"]?/,
            /chartVersion:\s*([0-9.]+)/,
            /chartVersion:\s*['"]?([0-9.]+)['"]?/,
            /--version\s*(?:=)?\s*([0-9.]+)/,
            /appVersion:\s*['"]?([0-9.]+)['"]?/
          ];
          for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
              setAddonVersions((prev) => ({
                ...prev,
                [addon.appDir]: match[1]
              }));
              return;
            }
          }
        }
        // Fallback: try documentation
        const docResponse = await fetch(
          `https://catalog.k0rdent.io/latest${addon.link.replace(/^\./, '')}`
        );
        if (docResponse.ok) {
          const docText = await docResponse.text();
          const docVersionMatch = docText.match(
            /--version\s*(?:=)?\s*([0-9.]+)/
          );
          if (docVersionMatch) {
            setAddonVersions((prev) => ({
              ...prev,
              [addon.appDir]: docVersionMatch[1]
            }));
            return;
          }
        }
      } catch {
        // ignore
      } finally {
        setLoadingVersions((prev) => ({ ...prev, [addon.appDir]: false }));
      }
    }
    initialAddons.forEach((addon: Addon) => {
      if (
        !addon.version &&
        !addonVersions[addon.appDir] &&
        !loadingVersions[addon.appDir]
      ) {
        fetchAddonVersion(addon);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAddons]);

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
      cell: (row: Addon) => {
        const version = row.version || addonVersions[row.appDir];
        const loading = loadingVersions[row.appDir];
        return loading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        ) : version ? (
          <span className="px-2 py-1 text-sm bg-gray-100 rounded-full">
            {version}
          </span>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        );
      }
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
                `https://catalog.k0rdent.io/latest${row.link.replace(/^./, '')}`,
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

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Addons Catalog</h1>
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
