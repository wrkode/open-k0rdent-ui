'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ClusterTemplate, Credential } from '@/lib/k8s-client';

// Form component to create a new cluster
export default function CreateClusterPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<ClusterTemplate[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ClusterTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({
    name: '',
    templateName: '',
    credentialName: '',
    credentialNamespace: 'kcm-system', // Add credential namespace tracking
    namespace: 'kcm-system',  // Default namespace
    config: {
      controlPlaneNumber: 3, // Default value - explicitly a number
      workersNumber: 2, // Default value - explicitly a number
      publicIP: false, // Default value
      region: '', // To be filled based on the template
      clusterLabels: {} // Added for cluster labels
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [templateConfig, setTemplateConfig] = useState<any>(null);
  // Add state for labels
  const [labelKeys, setLabelKeys] = useState<string[]>(['']);
  const [labelValues, setLabelValues] = useState<string[]>(['']);
  // Add state for kubeconfig files when adopting clusters
  const [kubeconfigFile, setKubeconfigFile] = useState<File | null>(null);
  const [kubeconfigContent, setKubeconfigContent] = useState<string>('');
  const [isAdoptedTemplate, setIsAdoptedTemplate] = useState(false);

  // Fetch templates and credentials on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch cluster templates
        const templatesResponse = await fetch('/api/clustertemplates');
        if (!templatesResponse.ok) {
          throw new Error('Failed to fetch cluster templates');
        }
        
        const templatesData = await templatesResponse.json();
        const templatesList = templatesData.items || [];
        
        // Filter out templates that are not valid
        const validTemplates = templatesList.filter((template: ClusterTemplate) => 
          template.status?.valid === true
        );
        
        setTemplates(validTemplates);

        // Fetch credentials from all namespaces
        const credentialsResponse = await fetch('/api/credentials?all=true');
        if (!credentialsResponse.ok) {
          throw new Error('Failed to fetch credentials');
        }
        
        const credentialsData = await credentialsResponse.json();
        setCredentials(credentialsData.items || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // When template changes, fetch its configuration
  useEffect(() => {
    const fetchTemplateConfig = async () => {
      if (!formData.templateName) {
        setSelectedTemplate(null);
        setTemplateConfig(null);
        setIsAdoptedTemplate(false);
        return;
      }

      try {
        const response = await fetch(`/api/clustertemplates/${formData.templateName}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch template: ${formData.templateName}`);
        }
        
        const template = await response.json();
        setSelectedTemplate(template);
        setTemplateConfig(template.status?.config);
        
        // Check if this is an adopted template
        setIsAdoptedTemplate(template.metadata.name.includes('adopted-'));
        
        // Initialize form data with template defaults if they exist
        if (template.status?.config) {
          const config = template.status.config;
          setFormData((prev: typeof formData) => ({
            ...prev,
            config: {
              ...prev.config,
              controlPlaneNumber: typeof config.controlPlaneNumber === 'number' ? config.controlPlaneNumber : Number(config.controlPlaneNumber) || prev.config.controlPlaneNumber,
              workersNumber: typeof config.workersNumber === 'number' ? config.workersNumber : Number(config.workersNumber) || prev.config.workersNumber,
              publicIP: config.publicIP || prev.config.publicIP,
              region: config.region || prev.config.region,
              // Other template-specific fields will be set by the form
            }
          }));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      }
    };

    fetchTemplateConfig();
  }, [formData.templateName]);

  // Add this useEffect after the fetchTemplateConfig useEffect
  // Ensure numeric values are always numbers, not strings
  useEffect(() => {
    // This effect runs when formData.config values might need type conversion
    if (formData.config) {
      // Check if our numeric fields are stored as strings and convert them
      const controlPlaneNumber = formData.config.controlPlaneNumber;
      const workersNumber = formData.config.workersNumber;
      
      if (typeof controlPlaneNumber === 'string' || typeof workersNumber === 'string') {
        // Only update if we need to convert types
        setFormData((prev: typeof formData) => ({
          ...prev,
          config: {
            ...prev.config,
            controlPlaneNumber: typeof controlPlaneNumber === 'string' ? Number(controlPlaneNumber) : controlPlaneNumber,
            workersNumber: typeof workersNumber === 'string' ? Number(workersNumber) : workersNumber,
          }
        }));
      }
    }
  }, [formData.config?.controlPlaneNumber, formData.config?.workersNumber]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    
    // Determine the field value based on input type
    let fieldValue: string | number | boolean = isCheckbox 
      ? (e.target as HTMLInputElement).checked 
      : value;
    
    // Convert to number if it's a number input
    if (type === 'number' && value !== '') {
      fieldValue = Number(value);
    }
    
    if (name.includes('.')) {
      // Handle nested fields (e.g., config.region, config.controlPlane.instanceType)
      const parts = name.split('.');
      
      setFormData((prev: typeof formData) => {
        let newFormData = { ...prev };
        
        // Handle up to 3 levels of nesting
        if (parts.length === 2) {
          const [parent, child] = parts;
          
          // Convert specific fields to numbers
          if ((child === 'controlPlaneNumber' || child === 'workersNumber') && typeof fieldValue === 'string' && fieldValue !== '') {
            fieldValue = Number(fieldValue);
          }
          
          newFormData = {
            ...newFormData,
            [parent]: {
              ...newFormData[parent],
              [child]: fieldValue
            }
          };
        } else if (parts.length === 3) {
          const [parent, child, grandchild] = parts;
          newFormData = {
            ...newFormData,
            [parent]: {
              ...newFormData[parent],
              [child]: {
                ...newFormData[parent]?.[child],
                [grandchild]: fieldValue
              }
            }
          };
        }
        
        return newFormData;
      });
    } else {
      // Handle top-level fields
      setFormData({
        ...formData,
        [name]: fieldValue
      });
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
    
    // Update formData.clusterLabels based on current label keys and values
    const updatedLabels: Record<string, string> = {};
    labelKeys.forEach((key, i) => {
      if (key.trim() && i < labelValues.length) {
        updatedLabels[key] = labelValues[i];
      }
    });
    
    setFormData({
      ...formData,
      config: {
        ...formData.config,
        clusterLabels: updatedLabels
      }
    });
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
    
    // Update formData.clusterLabels
    const updatedLabels: Record<string, string> = {};
    newLabelKeys.forEach((key, i) => {
      if (key.trim() && i < newLabelValues.length) {
        updatedLabels[key] = newLabelValues[i];
      }
    });
    
    setFormData({
      ...formData,
      config: {
        ...formData.config,
        clusterLabels: updatedLabels
      }
    });
  };

  // Add a function to handle credential selection
  const handleCredentialChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCredentialIndex = e.target.selectedIndex;
    if (selectedCredentialIndex > 0) { // Skip the "Select a credential" option
      const selectedCredential = credentials[selectedCredentialIndex - 1];
      setFormData((prev: typeof formData) => ({
        ...prev,
        credentialName: selectedCredential.metadata.name,
        credentialNamespace: selectedCredential.metadata.namespace || 'kcm-system'
      }));
    } else {
      setFormData((prev: typeof formData) => ({
        ...prev,
        credentialName: '',
        credentialNamespace: 'kcm-system'
      }));
    }
  };

  // Handle kubeconfig file upload
  const handleKubeconfigUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setKubeconfigFile(file);
    
    // Read file contents
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setKubeconfigContent(content);
    };
    reader.readAsText(file);
  };

  // Handle textarea input for kubeconfig
  const handleKubeconfigInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setKubeconfigContent(e.target.value);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // Validate required fields - credentials are always required
      if (!formData.name || !formData.templateName || !formData.credentialName) {
        throw new Error('Name, template, and credential are required');
      }

      // For adopted clusters, also validate kubeconfig
      if (isAdoptedTemplate && !kubeconfigContent) {
        throw new Error('Kubeconfig is required for adopting an existing cluster');
      }

      // Validate numeric fields
      const controlPlaneNumber = Number(formData.config.controlPlaneNumber);
      const workersNumber = Number(formData.config.workersNumber);
      
      if (isNaN(controlPlaneNumber) || controlPlaneNumber < 1) {
        throw new Error('Control plane nodes must be a number greater than 0');
      }
      
      if (isNaN(workersNumber) || workersNumber < 0) {
        throw new Error('Worker nodes must be a valid number (0 or greater)');
      }

      // Build the final labels object from the label keys and values
      const finalLabels: Record<string, string> = {};
      labelKeys.forEach((key, index) => {
        if (key.trim() && index < labelValues.length) {
          finalLabels[key] = labelValues[index];
        }
      });

      // Ensure numeric fields are actually numbers
      const configWithCorrectTypes = {
        ...formData.config,
        controlPlaneNumber: controlPlaneNumber,
        workersNumber: workersNumber,
        clusterLabels: finalLabels // Add the cluster labels
      };
      
      // For adopted clusters, add the kubeconfig to the config
      if (isAdoptedTemplate) {
        configWithCorrectTypes.kubeconfig = btoa(kubeconfigContent);
      }
      
      // Apply default AWS instance types if needed (when empty string is selected)
      if (selectedTemplate?.metadata.name.includes('aws')) {
        // Set default controlPlane instance type if not specified
        if (!formData.config?.controlPlane?.instanceType) {
          if (!configWithCorrectTypes.controlPlane) {
            configWithCorrectTypes.controlPlane = {};
          }
          console.log("Using default t3.medium for control plane instance type");
          configWithCorrectTypes.controlPlane.instanceType = "t3.medium";
        }
        
        // Set default worker instance type if not specified
        if (!formData.config?.worker?.instanceType) {
          if (!configWithCorrectTypes.worker) {
            configWithCorrectTypes.worker = {};
          }
          console.log("Using default t3.medium for worker instance type");
          configWithCorrectTypes.worker.instanceType = "t3.medium";
        }
      }
      
      // Apply default Azure VM sizes if needed
      if (selectedTemplate?.metadata.name.includes('azure')) {
        // Set default controlPlane VM size if not specified
        if (!formData.config?.controlPlane?.vmSize) {
          if (!configWithCorrectTypes.controlPlane) {
            configWithCorrectTypes.controlPlane = {};
          }
          console.log("Using default Standard_D2s_v3 for control plane VM size");
          configWithCorrectTypes.controlPlane.vmSize = "Standard_D2s_v3";
        }
        
        // Set default worker VM size if not specified
        if (!formData.config?.worker?.vmSize) {
          if (!configWithCorrectTypes.worker) {
            configWithCorrectTypes.worker = {};
          }
          console.log("Using default Standard_D2s_v3 for worker VM size");
          configWithCorrectTypes.worker.vmSize = "Standard_D2s_v3";
        }
      }
      
      // Create cluster deployment resource
      const clusterDeployment = {
        apiVersion: 'k0rdent.mirantis.com/v1alpha1',
        kind: 'ClusterDeployment',
        metadata: {
          name: formData.name,
        },
        spec: {
          template: formData.templateName,
          credential: formData.credentialName,
          propagateCredentials: true,
          config: configWithCorrectTypes,
        }
      };

      // Log the resource being sent for debugging
      console.log('Creating cluster with:', JSON.stringify(clusterDeployment, null, 2));

      // Add the credential namespace information
      console.log('Creating cluster with credential from namespace:', formData.credentialNamespace);

      // Submit to API with namespace info
      const response = await fetch('/api/clusters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resource: clusterDeployment,
          namespace: formData.namespace,
          credentialNamespace: formData.credentialNamespace // Add credential namespace
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create cluster');
      }

      // Navigate to clusters page on success
      router.push('/clusters');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setSubmitting(false);
    }
  };

  // Helper function to group templates by provider
  const getTemplatesByProvider = () => {
    const grouped: Record<string, ClusterTemplate[]> = {};
    
    templates.forEach(template => {
      // Skip adopted templates - they will be handled through the separate adoption flow
      if (template.metadata.name.includes('adopted-')) {
        return;
      }
      
      // Extract provider from template name
      const name = template.metadata.name;
      let provider = 'other';
      
      if (name.includes('aws-')) {
        provider = 'AWS';
      } else if (name.includes('azure-')) {
        provider = 'Azure';
      } else if (name.includes('vsphere-')) {
        provider = 'vSphere';
      } else if (name.includes('openstack-')) {
        provider = 'OpenStack';
      }
      
      if (!grouped[provider]) {
        grouped[provider] = [];
      }
      grouped[provider].push(template);
    });
    
    return grouped;
  };

  // Render loading state
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Create Cluster</h1>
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

  const templatesByProvider = getTemplatesByProvider();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Create Cluster</h1>
        <Link href="/clusters" className="text-blue-600 hover:underline">
          &larr; Back to Clusters
        </Link>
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
          {/* Basic Information */}
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Cluster Name*
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
                placeholder="Enter cluster name"
              />
            </div>

            <div>
              <label htmlFor="namespace" className="block text-sm font-medium text-gray-700 mb-1">
                Namespace*
              </label>
              <input
                type="text"
                id="namespace"
                name="namespace"
                value={formData.namespace}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
                placeholder="Enter namespace"
              />
              <p className="mt-1 text-xs text-gray-500">
                Namespace where the cluster will be created. Default is "kcm-system".
              </p>
            </div>

            {/* Template Selection */}
            <div>
              <label htmlFor="templateName" className="block text-sm font-medium text-gray-700 mb-1">
                Cluster Template*
              </label>
              <select
                id="templateName"
                name="templateName"
                value={formData.templateName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select a template</option>
                {Object.entries(templatesByProvider).map(([provider, providerTemplates]) => (
                  <optgroup key={provider} label={provider}>
                    {providerTemplates.map(template => (
                      <option key={template.metadata.name} value={template.metadata.name}>
                        {template.metadata.name} {template.status?.description ? `- ${template.status.description}` : ''}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Credential Selection */}
            <div>
              <label htmlFor="credentialName" className="block text-sm font-medium text-gray-700 mb-1">
                Provider Credential*
              </label>
              <select
                id="credentialName"
                name="credentialName"
                value={formData.credentialName}
                onChange={handleCredentialChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select a credential</option>
                {credentials.map(credential => (
                  <option key={`${credential.metadata.namespace}-${credential.metadata.name}`} value={credential.metadata.name}>
                    {credential.metadata.name} 
                    {credential.metadata.namespace && credential.metadata.namespace !== 'kcm-system' && 
                      ` (${credential.metadata.namespace})`} 
                    {credential.status?.description ? ` - ${credential.status.description}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Kubeconfig Upload Section for Adopted Clusters */}
          {isAdoptedTemplate && (
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium mb-4">Kubeconfig for Existing Cluster</h3>
              
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  For adopting an existing cluster, please provide the kubeconfig file. 
                  This will be used to connect to your existing cluster.
                </p>
                
                <div>
                  <label htmlFor="kubeconfig-file" className="block text-sm font-medium text-gray-700 mb-1">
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
                  <label htmlFor="kubeconfig-content" className="block text-sm font-medium text-gray-700 mb-1">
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
          )}

          {/* Template-specific configuration */}
          {selectedTemplate && templateConfig && !isAdoptedTemplate && (
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-medium mb-4">Cluster Configuration</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Common fields */}
                <div>
                  <label htmlFor="config.controlPlaneNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    Control Plane Nodes
                  </label>
                  <input
                    type="number"
                    id="config.controlPlaneNumber"
                    name="config.controlPlaneNumber"
                    value={formData.config.controlPlaneNumber}
                    onChange={handleInputChange}
                    min="1"
                    max="7"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Number of control plane nodes (1-7)
                  </p>
                </div>
                
                <div>
                  <label htmlFor="config.workersNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    Worker Nodes
                  </label>
                  <input
                    type="number"
                    id="config.workersNumber"
                    name="config.workersNumber"
                    value={formData.config.workersNumber}
                    onChange={handleInputChange}
                    min="0"
                    max="100"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Number of worker nodes (0-100)
                  </p>
                </div>
                
                {/* Provider specific fields - Region */}
                {selectedTemplate?.metadata.name.includes('aws') && (
                  <div>
                    <label htmlFor="config.region" className="block text-sm font-medium text-gray-700 mb-1">
                      AWS Region*
                    </label>
                    <select
                      id="config.region"
                      name="config.region"
                      value={formData.config.region}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select a region</option>
                      <option value="us-east-1">US East (N. Virginia)</option>
                      <option value="us-east-2">US East (Ohio)</option>
                      <option value="us-west-1">US West (N. California)</option>
                      <option value="us-west-2">US West (Oregon)</option>
                      <option value="eu-west-1">EU (Ireland)</option>
                      <option value="eu-central-1">EU (Frankfurt)</option>
                      <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
                      <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                    </select>
                  </div>
                )}
                
                {selectedTemplate?.metadata.name.includes('azure') && (
                  <div>
                    <label htmlFor="config.location" className="block text-sm font-medium text-gray-700 mb-1">
                      Azure Location*
                    </label>
                    <select
                      id="config.location"
                      name="config.location"
                      value={formData.config.location}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select a location</option>
                      <option value="eastus">East US</option>
                      <option value="eastus2">East US 2</option>
                      <option value="westus">West US</option>
                      <option value="westus2">West US 2</option>
                      <option value="westeurope">West Europe</option>
                      <option value="northeurope">North Europe</option>
                    </select>
                  </div>
                )}
                
                {/* Public IP checkbox */}
                <div className="flex items-center mt-2">
                  <input
                    type="checkbox"
                    id="config.publicIP"
                    name="config.publicIP"
                    checked={formData.config.publicIP}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="config.publicIP" className="ml-2 block text-sm text-gray-700">
                    Assign Public IP
                  </label>
                </div>
                
                {/* Instance Types - AWS */}
                {selectedTemplate?.metadata.name.includes('aws') && (
                  <>
                    <div>
                      <label htmlFor="config.controlPlane.instanceType" className="block text-sm font-medium text-gray-700 mb-1">
                        Control Plane Instance Type
                      </label>
                      <select
                        id="config.controlPlane.instanceType"
                        name="config.controlPlane.instanceType"
                        value={formData.config?.controlPlane?.instanceType || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Default (t3.medium)</option>
                        <option value="t3.medium">t3.medium</option>
                        <option value="t3.large">t3.large</option>
                        <option value="m5.large">m5.large</option>
                        <option value="m5.xlarge">m5.xlarge</option>
                      </select>
                    </div>
                    
                    <div>
                      <label htmlFor="config.worker.instanceType" className="block text-sm font-medium text-gray-700 mb-1">
                        Worker Instance Type
                      </label>
                      <select
                        id="config.worker.instanceType"
                        name="config.worker.instanceType"
                        value={formData.config?.worker?.instanceType || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Default (t3.medium)</option>
                        <option value="t3.medium">t3.medium</option>
                        <option value="t3.large">t3.large</option>
                        <option value="m5.large">m5.large</option>
                        <option value="m5.xlarge">m5.xlarge</option>
                      </select>
                    </div>
                  </>
                )}
                
                {/* Instance Types - Azure */}
                {selectedTemplate?.metadata.name.includes('azure') && (
                  <>
                    <div>
                      <label htmlFor="config.controlPlane.vmSize" className="block text-sm font-medium text-gray-700 mb-1">
                        Control Plane VM Size
                      </label>
                      <select
                        id="config.controlPlane.vmSize"
                        name="config.controlPlane.vmSize"
                        value={formData.config?.controlPlane?.vmSize || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Default (Standard_D2s_v3)</option>
                        <option value="Standard_D2s_v3">Standard_D2s_v3</option>
                        <option value="Standard_D4s_v3">Standard_D4s_v3</option>
                        <option value="Standard_D8s_v3">Standard_D8s_v3</option>
                      </select>
                    </div>
                    
                    <div>
                      <label htmlFor="config.worker.vmSize" className="block text-sm font-medium text-gray-700 mb-1">
                        Worker VM Size
                      </label>
                      <select
                        id="config.worker.vmSize"
                        name="config.worker.vmSize"
                        value={formData.config?.worker?.vmSize || ''}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Default (Standard_D2s_v3)</option>
                        <option value="Standard_D2s_v3">Standard_D2s_v3</option>
                        <option value="Standard_D4s_v3">Standard_D4s_v3</option>
                        <option value="Standard_D8s_v3">Standard_D8s_v3</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Cluster Labels Section */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-medium mb-4">Cluster Labels</h3>
            
            <p className="text-sm text-gray-600 mb-4">
              Labels determine which Multi-Cluster Services will be deployed to this cluster.
              Services with matching label selectors will be deployed to this cluster.
            </p>
            
            <div className="space-y-3">
              {labelKeys.map((key, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={key}
                      onChange={(e) => handleLabelChange(index, true, e.target.value)}
                      placeholder="Label key"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      value={labelValues[index]}
                      onChange={(e) => handleLabelChange(index, false, e.target.value)}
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
            <Link
              href="/clusters"
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
            >
              {submitting ? 'Creating...' : 'Create Cluster'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 