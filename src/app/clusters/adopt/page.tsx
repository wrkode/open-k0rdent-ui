'use client';

import BackLink from '@/components/ui/BackLink';
import Button from '@/components/ui/Button';
import { ClusterTemplate, Credential } from '@/lib/k8s-client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AdoptClusterPage() {
  const router = useRouter();
  const [kubeconfigContent, setKubeconfigContent] = useState<string>('');
  const [kubeconfigFile, setKubeconfigFile] = useState<File | null>(null);
  const [clusterName, setClusterName] = useState<string>('');
  const [namespace, setNamespace] = useState<string>('kcm-system');
  const [templates, setTemplates] = useState<ClusterTemplate[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [selectedCredential, setSelectedCredential] = useState<string>('');
  const [credentialNamespace, setCredentialNamespace] =
    useState<string>('kcm-system');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [labelKeys, setLabelKeys] = useState<string[]>(['']);
  const [labelValues, setLabelValues] = useState<string[]>(['']);

  // Fetch available templates for adopted clusters and credentials
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch templates
        console.log('Fetching templates...');
        const templatesResponse = await fetch('/api/clustertemplates');
        if (!templatesResponse.ok) {
          throw new Error('Failed to fetch templates');
        }

        const templatesData = await templatesResponse.json();

        // Filter templates to only include adopted ones
        const adoptedTemplates = (templatesData.items || []).filter(
          (template: ClusterTemplate) =>
            template.metadata.name.includes('adopted-')
        );

        console.log(`Found ${adoptedTemplates.length} adopted templates`);
        setTemplates(adoptedTemplates);

        // Set default template if any exist
        if (adoptedTemplates.length > 0) {
          setSelectedTemplate(adoptedTemplates[0].metadata.name);
        }

        // Fetch credentials
        console.log('Fetching credentials...');
        const credentialsResponse = await fetch('/api/credentials?all=true');
        if (!credentialsResponse.ok) {
          throw new Error(
            `Failed to fetch credentials: ${credentialsResponse.status} ${credentialsResponse.statusText}`
          );
        }

        const credentialsData = await credentialsResponse.json();
        console.log('Credentials API response:', credentialsData);

        if (
          credentialsData &&
          credentialsData.items &&
          Array.isArray(credentialsData.items)
        ) {
          console.log(`Found ${credentialsData.items.length} credentials`);
          setCredentials(credentialsData.items);

          // Log some information about the credentials for debugging
          credentialsData.items.forEach((cred: Credential, index: number) => {
            console.log(
              `Credential ${index + 1}: ${cred.metadata.name} (namespace: ${cred.metadata.namespace || 'kcm-system'})`
            );
          });
        } else {
          console.warn(
            'Unexpected credentials response format:',
            credentialsData
          );
          setCredentials([]);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Error fetching data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle kubeconfig file upload
  const handleKubeconfigUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setKubeconfigFile(file);

    // Read file contents
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setKubeconfigContent(content);

      // Try to extract cluster name from kubeconfig
      try {
        const kubeconfig = JSON.parse(content);
        if (kubeconfig.clusters && kubeconfig.clusters[0]?.name) {
          setClusterName(kubeconfig.clusters[0].name);
        }
      } catch (e) {
        // Not valid JSON, try to extract from YAML (simple approach)
        const nameMatch = content.match(/name:\s*([^\s]+)/);
        if (nameMatch && nameMatch[1]) {
          setClusterName(nameMatch[1]);
        }
      }
    };
    reader.readAsText(file);
  };

  // Handle textarea input for kubeconfig
  const handleKubeconfigInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setKubeconfigContent(e.target.value);
  };

  // Handle credential selection
  const handleCredentialChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const credentialName = e.target.value;
    setSelectedCredential(credentialName);

    // Find the corresponding credential to get its namespace
    const selectedCred = credentials.find(
      (cred) => cred.metadata.name === credentialName
    );
    if (selectedCred) {
      setCredentialNamespace(selectedCred.metadata.namespace || 'kcm-system');
    } else {
      setCredentialNamespace('kcm-system');
    }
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
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // Validate required fields
      if (!clusterName) {
        throw new Error('Cluster name is required');
      }

      if (!kubeconfigContent) {
        throw new Error(
          'Kubeconfig is required for adopting an existing cluster'
        );
      }

      if (!selectedCredential) {
        throw new Error(
          'A provider credential is required for adopting a cluster'
        );
      }

      // If no adopted templates exist, use the default fallback
      const templateName = selectedTemplate || 'adopted-cluster';

      // Create clusterLabels object from label keys and values
      const clusterLabels: Record<string, string> = {};
      labelKeys.forEach((key, index) => {
        if (key && labelValues[index]) {
          clusterLabels[key] = labelValues[index];
        }
      });

      // Find the selected credential to get its provider
      const selectedCredentialObj = credentials.find(
        (cred) =>
          cred.metadata.name === selectedCredential &&
          (cred.metadata.namespace === credentialNamespace ||
            !cred.metadata.namespace)
      );

      // Use the credential's provider or default to 'external' if not found
      const provider = selectedCredentialObj?.spec?.provider || 'external';

      // Create cluster deployment resource
      const clusterDeployment = {
        kind: 'ClusterDeployment',
        metadata: {
          name: clusterName,
          labels: {
            'k0rdent.mirantis.com/type': 'adopted'
          }
        },
        spec: {
          template: templateName,
          credential: selectedCredential,
          config: {
            kubeconfig: btoa(kubeconfigContent),
            controlPlaneNumber: 1,
            workersNumber: 0,
            provider: provider,
            publicIP: false,
            region: 'external',
            clusterLabels
          }
        }
      };

      // Submit to API with namespace info
      const response = await fetch('/api/clusters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resource: clusterDeployment,
          namespace: namespace,
          credentialNamespace: credentialNamespace
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to adopt cluster');
      }

      // Navigate to clusters page on success
      router.push('/clusters');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Adopt Existing Cluster</h1>
        <BackLink href="/clusters">Back to Clusters</BackLink>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Cluster Details</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Cluster Name*
              </label>
              <input
                type="text"
                id="name"
                value={clusterName}
                onChange={(e) => setClusterName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
                placeholder="Enter cluster name"
              />
            </div>

            <div>
              <label
                htmlFor="namespace"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Namespace*
              </label>
              <input
                type="text"
                id="namespace"
                value={namespace}
                onChange={(e) => setNamespace(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
                placeholder="Enter namespace"
              />
              <p className="mt-1 text-xs text-gray-500">
                Namespace where the cluster will be created. Default is
                "kcm-system".
              </p>
            </div>

            {/* Template Selection */}
            <div>
              <label
                htmlFor="template"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Cluster Template
              </label>
              {loading ? (
                <div className="animate-pulse h-10 bg-gray-200 rounded-md"></div>
              ) : templates.length > 0 ? (
                <select
                  id="template"
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  {templates.map((template) => (
                    <option
                      key={template.metadata.name}
                      value={template.metadata.name}
                    >
                      {template.metadata.name}{' '}
                      {template.status?.description
                        ? `- ${template.status.description}`
                        : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex flex-col space-y-2">
                  <select
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 text-gray-500"
                  >
                    <option>No adoption templates available</option>
                  </select>
                  <p className="text-xs text-gray-500">
                    No adoption templates found. A default template will be
                    created automatically.
                  </p>
                </div>
              )}
            </div>

            {/* Credential Selection */}
            <div>
              <label
                htmlFor="credential"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Provider Credential*
              </label>
              {loading ? (
                <div className="animate-pulse h-10 bg-gray-200 rounded-md"></div>
              ) : credentials.length > 0 ? (
                <select
                  id="credential"
                  value={selectedCredential}
                  onChange={handleCredentialChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select a credential</option>
                  {credentials.map((credential) => (
                    <option
                      key={`${credential.metadata.namespace}-${credential.metadata.name}`}
                      value={credential.metadata.name}
                    >
                      {credential.metadata.name}
                      {credential.metadata.namespace &&
                        credential.metadata.namespace !== 'kcm-system' &&
                        ` (${credential.metadata.namespace})`}
                      {credential.status?.description
                        ? ` - ${credential.status.description}`
                        : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex flex-col space-y-2">
                  <select
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 text-gray-500"
                  >
                    <option>No credentials available</option>
                  </select>
                  <p className="text-xs text-gray-500">
                    Please create a credential first before adopting a cluster.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Kubeconfig Section */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-medium mb-4">
              Kubeconfig for Existing Cluster
            </h3>

            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                To adopt an existing cluster, please provide the kubeconfig
                file. This will be used to connect to your existing cluster.
              </p>

              <div>
                <label
                  htmlFor="kubeconfig-file"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Upload Kubeconfig File
                </label>
                <input
                  type="file"
                  id="kubeconfig-file"
                  accept=".yaml,.yml,.json,.txt"
                  onChange={handleKubeconfigUpload}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-md file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="kubeconfig-content"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Or Paste Kubeconfig Content
                </label>
                <textarea
                  id="kubeconfig-content"
                  value={kubeconfigContent}
                  onChange={handleKubeconfigInput}
                  rows={6}
                  placeholder="Paste your kubeconfig content here..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                />
              </div>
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

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Button href="/clusters" variant="secondary">
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
              isLoading={submitting}
            >
              Adopt Cluster
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
