'use client';

import { useState, useEffect } from 'react';
import { Credential } from '@/lib/k8s-client';
import DataTable, { Column } from '@/components/ui/DataTable';
import Select from '@/components/ui/Select';

export default function CredentialsPage() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filteredCredentials, setFilteredCredentials] = useState<Credential[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [namespaceFilter, setNamespaceFilter] = useState<string>('all');
  const [availableNamespaces, setAvailableNamespaces] = useState<string[]>([]);

  useEffect(() => {
    const fetchCredentials = async () => {
      try {
        const response = await fetch('/api/credentials?all=true');
        if (!response.ok) {
          throw new Error('Failed to fetch credentials');
        }
        
        const data = await response.json();
        const allCredentials = data.items || [];
        setCredentials(allCredentials);
        
        // Extract unique namespaces for filtering with proper type casting
        const namespaces = [...new Set(allCredentials.map((cred: Credential) => cred.metadata.namespace))] as string[];
        setAvailableNamespaces(namespaces);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchCredentials();
  }, []);

  // Apply filters whenever credentials, search term, or namespace filter changes
  useEffect(() => {
    let filtered = [...credentials];
    
    // Apply namespace filter
    if (namespaceFilter !== 'all') {
      filtered = filtered.filter(cred => cred.metadata.namespace === namespaceFilter);
    }
    
    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(cred => 
        cred.metadata.name.toLowerCase().includes(term) ||
        (cred.status?.description && cred.status.description.toLowerCase().includes(term))
      );
    }
    
    setFilteredCredentials(filtered);
  }, [credentials, searchTerm, namespaceFilter]);

  // Generate namespace options for the Select component
  const namespaceOptions = [
    { value: 'all', label: 'All Namespaces' },
    ...availableNamespaces.map(ns => ({ value: ns, label: ns }))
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
        <span className="text-gray-500">
          {credential.metadata.namespace}
        </span>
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
        const statusColor = isReady ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
        const statusText = isReady ? 'Ready' : 'Not Ready';
        
        return (
          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor}`}>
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
        
        return (
          <span className="text-gray-500">
            {formattedDate}
          </span>
        );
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

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Credentials</h1>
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

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Credentials</h1>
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
              Credentials need to be created using kubectl or another Kubernetes client.
            </p>
          </div>
        ) : (
          <DataTable
            data={filteredCredentials}
            columns={columns}
            keyExtractor={(credential) => `${credential.metadata.namespace}-${credential.metadata.name}`}
          />
        )}
      </div>

      <div className="mt-4 text-sm text-gray-500">
        <p>Note: Credentials are managed using kubectl or other Kubernetes tools. They cannot be created or edited from this UI.</p>
        <p>Creating credentials in k0rdent involves a multi-step process:</p>
        
        <div className="mt-4">
          <h3 className="text-lg font-medium mb-2">Step 1: Create a Secret with Provider Credentials</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-xs">
{`apiVersion: v1
kind: Secret
metadata:
  name: aws-cluster-identity-secret
  namespace: kcm-system
type: Opaque
stringData:
  AccessKeyID: EXAMPLE_ACCESS_KEY_ID
  SecretAccessKey: EXAMPLE_SECRET_ACCESS_KEY`}
          </pre>
        </div>
        
        <div className="mt-4">
          <h3 className="text-lg font-medium mb-2">Step 2: Create a ClusterIdentity Referencing the Secret</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-xs">
{`apiVersion: infrastructure.cluster.x-k8s.io/v1beta2
kind: AWSClusterStaticIdentity
metadata:
  name: aws-cluster-identity
spec:
  secretRef: aws-cluster-identity-secret
  allowedNamespaces:
    selector:
      matchLabels: {}`}
          </pre>
          <p className="mt-2">The above example is for AWS. For other providers, the Kind will be different (e.g., AzureClusterIdentity for Azure).</p>
        </div>
        
        <div className="mt-4">
          <h3 className="text-lg font-medium mb-2">Step 3: Create the Credential Object</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-xs">
{`apiVersion: k0rdent.mirantis.com/v1alpha1
kind: Credential
metadata:
  name: aws-cluster-credential
  namespace: kcm-system
spec:
  description: "AWS Production Account"
  identityRef:
    apiVersion: infrastructure.cluster.x-k8s.io/v1beta2
    kind: AWSClusterStaticIdentity
    name: aws-cluster-identity`}
          </pre>
          <p className="mt-2">This is the object that will appear in this Credentials UI. You can use the <code>description</code> field to provide additional information about the credential.</p>
        </div>
        
        <div className="mt-4">
          <h3 className="text-lg font-medium mb-2">Step 4: Use the Credential in ClusterDeployment</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-xs">
{`apiVersion: k0rdent.mirantis.com/v1alpha1
kind: ClusterDeployment
metadata:
  name: my-aws-cluster
  namespace: kcm-system
spec:
  template: aws-standalone-cp-0-2-0
  credential: aws-cluster-credential
  config:
    clusterLabels: {}
    region: us-east-2
    controlPlane:
      instanceType: t3.small
    worker:
      instanceType: t3.small`}
          </pre>
          <p className="mt-2">Once the credential is created, it can be referenced in a ClusterDeployment as shown above.</p>
        </div>
        
        <p className="mt-4">For more detailed information, refer to the <a href="https://docs.k0rdent.io/latest/admin/access/credentials/credentials-process/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">k0rdent documentation on Credentials</a>.</p>
      </div>
    </div>
  );
} 