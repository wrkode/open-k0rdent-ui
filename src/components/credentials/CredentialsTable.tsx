'use client';

import Button from '@/components/ui/Button';
import DataTable, { Column } from '@/components/ui/DataTable';
import Select from '@/components/ui/Select';
import { Credential } from '@/lib/k8s-client';
import { RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CredentialsTableClientProps {
  credentials: Credential[];
  error: string | null;
}

export function CredentialsTable({
  credentials,
  error: initialError
}: CredentialsTableClientProps) {
  const [filteredCredentials, setFilteredCredentials] =
    useState<Credential[]>(credentials);
  const [searchTerm, setSearchTerm] = useState('');
  const [namespaceFilter, setNamespaceFilter] = useState<string>('all');
  const [availableNamespaces, setAvailableNamespaces] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  useEffect(() => {
    // Extract unique namespaces for filtering
    const namespaces = [
      ...new Set(credentials.map((cred) => cred.metadata.namespace))
    ];
    setAvailableNamespaces(namespaces);
  }, [credentials]);

  useEffect(() => {
    let filtered = [...credentials];
    if (namespaceFilter !== 'all') {
      filtered = filtered.filter(
        (cred) => cred.metadata.namespace === namespaceFilter
      );
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (cred) =>
          cred.metadata.name.toLowerCase().includes(term) ||
          (cred.status?.description &&
            cred.status.description.toLowerCase().includes(term))
      );
    }
    setFilteredCredentials(filtered);
  }, [credentials, searchTerm, namespaceFilter]);

  // Generate namespace options for the Select component
  const namespaceOptions = [
    { value: 'all', label: 'All Namespaces' },
    ...availableNamespaces.map((ns) => ({ value: ns, label: ns }))
  ];

  // Define columns for the DataTable
  const columns: Column<Credential>[] = [
    {
      header: 'Name',
      key: 'name',
      cell: (credential) => (
        <span className="text-blue-600 font-medium">
          {credential.metadata.name}
        </span>
      )
    },
    {
      header: 'Namespace',
      key: 'namespace',
      cell: (credential) => (
        <span className="text-gray-500">{credential.metadata.namespace}</span>
      )
    },
    {
      header: 'Provider',
      key: 'provider',
      cell: (credential) => (
        <span className="text-gray-500">
          {credential.spec.provider || 'Unknown'}
        </span>
      )
    },
    {
      header: 'Status',
      key: 'status',
      cell: (credential) => {
        const isReady = credential.status?.ready === true;
        const statusColor = isReady
          ? 'bg-green-100 text-green-800'
          : 'bg-yellow-100 text-yellow-800';
        const statusText = isReady ? 'Ready' : 'Not Ready';
        return (
          <span
            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor}`}
          >
            {statusText}
          </span>
        );
      }
    },
    {
      header: 'Created',
      key: 'created',
      cell: (credential) => {
        const creationDate = new Date(credential.metadata.creationTimestamp);
        const formattedDate = creationDate.toLocaleDateString();
        return <span className="text-gray-500">{formattedDate}</span>;
      }
    },
    {
      header: 'Description',
      key: 'description',
      className: 'max-w-xs truncate',
      cell: (credential) => (
        <span className="text-gray-500">
          {credential.status?.description || '-'}
        </span>
      )
    }
  ];

  // Refresh button is now just a client-side UI reset (no server fetch)
  const handleRefresh = () => {
    setRefreshing(true);
    setError(initialError);
    setSearchTerm('');
    setNamespaceFilter('all');
    setTimeout(() => setRefreshing(false), 500); // Simulate refresh
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Credentials</h1>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleRefresh}
            disabled={refreshing}
            isLoading={refreshing}
            leftIcon={<RefreshCw className="h-4 w-4" />}
            aria-label="Refresh credentials"
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {/* Filters */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col md:flex-row gap-4 md:items-center">
          <div className="md:flex-1">
            <input
              type="text"
              placeholder="Search credentials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 w-full"
            />
          </div>
          <div className="min-w-[200px]">
            <Select
              value={namespaceFilter}
              onChange={(e) => setNamespaceFilter(e.target.value)}
              options={namespaceOptions}
              aria-label="Filter by namespace"
            />
          </div>
        </div>

        {filteredCredentials.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-gray-500">No credentials found.</p>
            <p className="text-sm text-gray-400 mt-1">
              Credentials need to be created using kubectl or another Kubernetes
              client.
            </p>
          </div>
        ) : (
          <DataTable
            data={filteredCredentials}
            columns={columns}
            keyExtractor={(credential) =>
              `${credential.metadata.namespace}-${credential.metadata.name}`
            }
          />
        )}
      </div>

      <div className="mt-4 text-sm text-gray-500">
        <p>
          Note: Credentials are managed using kubectl or other Kubernetes tools
          (like Lens). Currently, credentials cannot be created or edited from
          this UI.
        </p>
        <p className="mt-4">
          For more detailed information, refer to the{' '}
          <a
            href="https://docs.k0rdent.io/latest/admin/access/credentials/credentials-process/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            k0rdent documentation on Credentials
          </a>
          .
        </p>
      </div>
    </div>
  );
}
