'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Credential } from '@/lib/k8s-client';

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
        <div className="flex space-x-2">
          {/* Additional action buttons could go here */}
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
          <div>
            <select
              value={namespaceFilter}
              onChange={(e) => setNamespaceFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Namespaces</option>
              {availableNamespaces.map(ns => (
                <option key={ns} value={ns}>{ns}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Credentials List */}
        {filteredCredentials.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-gray-500">No credentials found.</p>
            <p className="text-sm text-gray-400 mt-1">
              Credentials need to be created using kubectl or another Kubernetes client.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Namespace
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Provider
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCredentials.map((credential) => {
                  const creationDate = new Date(credential.metadata.creationTimestamp);
                  const formattedDate = creationDate.toLocaleDateString();
                  
                  // Determine status color
                  const isReady = credential.status?.ready === true;
                  const statusColor = isReady ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
                  const statusText = isReady ? 'Ready' : 'Not Ready';

                  return (
                    <tr key={`${credential.metadata.namespace}-${credential.metadata.name}`}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                        {credential.metadata.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {credential.metadata.namespace}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {credential.spec.provider || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor}`}>
                          {statusText}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formattedDate}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {credential.status?.description || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-4 text-sm text-gray-500">
        <p>Note: Credentials are managed using kubectl or other Kubernetes tools. They cannot be created or edited from this UI.</p>
        <p>Example command to create a credential: <code className="bg-gray-100 px-1 py-0.5 rounded">kubectl apply -f credential.yaml</code></p>
        
        <div className="mt-4">
          <h3 className="text-lg font-medium mb-2">Example AWS Credential YAML</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-xs">
{`apiVersion: k0rdent.mirantis.com/v1alpha1
kind: Credential
metadata:
  name: aws-credential
  namespace: your-namespace
spec:
  provider: aws
  access_key: YOUR_AWS_ACCESS_KEY
  secret_key: YOUR_AWS_SECRET_KEY
  region: us-east-1`}
          </pre>
          <p className="mt-2">Replace <code>your-namespace</code> with the namespace where you want to create the credential.</p>
        </div>
      </div>
    </div>
  );
} 