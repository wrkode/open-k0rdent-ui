'use client';

import { useState, useEffect, Suspense, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ServiceTemplate } from '@/lib/k8s-client';

interface ServiceConfig {
  name: string;
  namespace: string;
  template: string;
  values?: string;
}

interface FormData {
  name: string;
  priority: number;
  syncMode: string;
  stopOnConflict: boolean;
  labelSelector: Record<string, string>;
  services: ServiceConfig[];
}

// Create a client component that uses useSearchParams
function ServiceForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedTemplate = searchParams.get('template');

  const [formData, setFormData] = useState<FormData>({
    name: '',
    priority: 100, // Default value according to CRD
    syncMode: 'Continuous', // Default value according to CRD
    stopOnConflict: false,
    labelSelector: {},
    services: [
      {
        name: '',
        namespace: 'default',
        template: preselectedTemplate || '',
        values: ''
      }
    ]
  });

  const [templates, setTemplates] = useState<ServiceTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [labelKeys, setLabelKeys] = useState<string[]>(['']);
  const [labelValues, setLabelValues] = useState<string[]>(['']);

  const syncModes = [
    { value: 'Continuous', label: 'Continuous Sync' },
    { value: 'OneTime', label: 'One Time Only' },
    { value: 'ForceSync', label: 'Force Sync' }
  ];

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await fetch('/api/servicetemplates');
        if (!response.ok) {
          throw new Error('Failed to fetch service templates');
        }
        const data = await response.json();
        
        // Log the structure of the data to help diagnose issues
        console.log('API response data structure:', JSON.stringify({
          dataType: typeof data,
          hasItems: data && 'items' in data,
          itemsType: data && 'items' in data ? typeof data.items : 'undefined',
          isItemsArray: data && 'items' in data ? Array.isArray(data.items) : false,
          itemsLength: data && 'items' in data && Array.isArray(data.items) ? data.items.length : 'N/A'
        }));
        
        // Ensure templates is always an array
        const templateItems = Array.isArray(data.items) ? data.items : 
                             (data.items ? [data.items] : []);
        setTemplates(templateItems);
      } catch (err) {
        console.error('Error fetching service templates:', err);
        console.error('Error details:', JSON.stringify(err, null, 2));
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      setFormData(prev => ({
        ...prev,
        [name]: checkbox.checked
      }));
    } else if (type === 'number') {
      setFormData(prev => ({
        ...prev,
        [name]: parseInt(value, 10)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleServiceChange = (index: number, field: keyof ServiceConfig, value: string) => {
    const newServices = [...formData.services];
    newServices[index] = {
      ...newServices[index],
      [field]: value
    };
    setFormData(prev => ({
      ...prev,
      services: newServices
    }));
  };

  const addService = () => {
    setFormData(prev => ({
      ...prev,
      services: [
        ...prev.services,
        {
          name: '',
          namespace: 'default',
          template: '',
          values: ''
        }
      ]
    }));
  };

  const removeService = (index: number) => {
    if (formData.services.length <= 1) return;
    const newServices = [...formData.services];
    newServices.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      services: newServices
    }));
  };

  const handleLabelChange = (index: number, isKey: boolean, value: string) => {
    // Update the label key or value in the state arrays
    const newKeys = [...labelKeys];
    const newValues = [...labelValues];
    
    if (isKey) {
      newKeys[index] = value;
    } else {
      newValues[index] = value;
    }
    
    setLabelKeys(newKeys);
    setLabelValues(newValues);
    
    // Create a new labelSelector object
    const newLabelSelector: Record<string, string> = {};
    for (let i = 0; i < newKeys.length; i++) {
      if (newKeys[i] && newValues[i]) {
        newLabelSelector[newKeys[i]] = newValues[i];
      }
    }
    
    setFormData(prev => ({
      ...prev,
      labelSelector: newLabelSelector
    }));
  };

  const addLabel = () => {
    setLabelKeys([...labelKeys, '']);
    setLabelValues([...labelValues, '']);
  };

  const removeLabel = (index: number) => {
    if (labelKeys.length <= 1) return;
    
    const newKeys = [...labelKeys];
    const newValues = [...labelValues];
    
    newKeys.splice(index, 1);
    newValues.splice(index, 1);
    
    setLabelKeys(newKeys);
    setLabelValues(newValues);
    
    // Update the labelSelector
    const newLabelSelector: Record<string, string> = {};
    for (let i = 0; i < newKeys.length; i++) {
      if (newKeys[i] && newValues[i]) {
        newLabelSelector[newKeys[i]] = newValues[i];
      }
    }
    
    setFormData(prev => ({
      ...prev,
      labelSelector: newLabelSelector
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);
    
    try {
      // Validate required fields
      if (!formData.name) {
        throw new Error('Service name is required');
      }
      
      // Validate services
      if (formData.services.length === 0) {
        throw new Error('At least one service configuration is required');
      }
      
      for (const service of formData.services) {
        if (!service.name || !service.template) {
          throw new Error('Service name and template are required for all service configurations');
        }
      }
      
      // Create the multi-cluster service resource
      const resource = {
        apiVersion: 'k0rdent.mirantis.com/v1alpha1',
        kind: 'MultiClusterService',
        metadata: {
          name: formData.name
        },
        spec: {
          clusterSelector: {
            matchLabels: formData.labelSelector
          },
          serviceSpec: {
            services: formData.services.map(svc => ({
              name: svc.name,
              namespace: svc.namespace || 'default',
              template: svc.template,
              ...(svc.values ? { values: svc.values } : {})
            })),
            priority: formData.priority,
            syncMode: formData.syncMode,
            stopOnConflict: formData.stopOnConflict
          }
        }
      };
      
      console.log('Creating service with:', JSON.stringify(resource, null, 2));
      
      // Submit the request to create the service
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ resource })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create multi-cluster service');
      }
      
      setSuccess('Multi-cluster service created successfully!');
      
      // Redirect to the services page after a brief delay
      setTimeout(() => {
        router.push('/services');
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Create Multi-Cluster Service</h1>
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

  // Group templates by category
  const getTemplatesByCategory = () => {
    const grouped: Record<string, ServiceTemplate[]> = {};
    
    // Ensure templates is an array before using forEach
    if (!Array.isArray(templates)) {
      console.error('Templates is not an array:', templates);
      return {};
    }
    
    templates.forEach(template => {
      // Add null check for template and metadata
      if (!template || !template.metadata || !template.metadata.name) {
        return;
      }
      
      const name = template.metadata.name;
      let category = 'Other';
      
      if (name.includes('cert-manager')) {
        category = 'Certificate Management';
      } else if (name.includes('ingress')) {
        category = 'Ingress Controllers';
      } else if (name.includes('dex')) {
        category = 'Authentication';
      } else if (name.includes('kof')) {
        category = 'Observability';
      } else if (name.includes('kyverno')) {
        category = 'Policy Management';
      } else if (name.includes('velero')) {
        category = 'Backup & Restore';
      } else if (name.includes('secrets')) {
        category = 'Secret Management';
      }
      
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(template);
    });
    
    return grouped;
  };

  const templatesByCategory = getTemplatesByCategory();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Create Multi-Cluster Service</h1>
        <Link href="/services" className="text-blue-600 hover:underline">
          &larr; Back to Services
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <h2 className="text-green-800 font-semibold">Success</h2>
          <p className="text-green-600">{success}</p>
        </div>
      )}

      {templates.length === 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 text-center">
            <h2 className="text-xl font-medium text-gray-900 mb-4">No Service Templates Available</h2>
            <p className="text-gray-600 mb-6">
              You need to create a service template before you can create a multi-cluster service.
            </p>
            <Link
              href="/create/servicetemplate"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              Create Service Template
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-medium">Service Information</h2>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Service Name*
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter a unique name for your service"
                />
                <p className="mt-1 text-xs text-gray-500">
                  This name will identify your multi-cluster service
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <input
                    type="number"
                    id="priority"
                    name="priority"
                    required
                    min="1"
                    max="2147483646"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Higher values mean higher priority (1-2147483646, default is 100)
                  </p>
                </div>
                
                <div>
                  <label htmlFor="syncMode" className="block text-sm font-medium text-gray-700 mb-1">
                    Sync Mode
                  </label>
                  <select
                    id="syncMode"
                    name="syncMode"
                    required
                    value={formData.syncMode}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {syncModes.map(mode => (
                      <option key={mode.value} value={mode.value}>
                        {mode.label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    How the service should be synchronized with target clusters
                  </p>
                </div>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="stopOnConflict"
                  name="stopOnConflict"
                  checked={formData.stopOnConflict}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="stopOnConflict" className="ml-2 block text-sm text-gray-700">
                  Stop on Conflict
                </label>
                <p className="ml-2 text-xs text-gray-500">
                  If enabled, deployment will stop after encountering the first conflict
                </p>
              </div>
            </div>
          </div>

          {/* Cluster Selector */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-medium">Cluster Selector</h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600 mb-4">
                Select which clusters this service should be deployed to using label selectors. Clusters matching all these labels will receive the service.
              </p>
              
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
                    disabled={labelKeys.length <= 1}
                    className="p-2 text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    ✕
                  </button>
                </div>
              ))}
              
              <button
                type="button"
                onClick={addLabel}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200"
              >
                + Add Label
              </button>
              
              <div className="mt-2 bg-blue-50 p-3 rounded-md">
                <p className="text-xs text-blue-800">
                  <span className="font-medium">Tip:</span> Common cluster labels include 'environment' (e.g. prod, staging), and 'region' or 'location'. Use label selectors to target specific clusters.
                </p>
              </div>
            </div>
          </div>

          {/* Service Configurations */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-medium">Service Configurations</h2>
            </div>
            <div className="p-6 space-y-6">
              {formData.services.map((service, index) => (
                <div key={index} className="p-4 border rounded-lg bg-gray-50">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-md font-medium">Service #{index + 1}</h3>
                    <button
                      type="button"
                      onClick={() => removeService(index)}
                      disabled={formData.services.length <= 1}
                      className="text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Service Name*
                      </label>
                      <input
                        type="text"
                        required
                        value={service.name}
                        onChange={(e) => handleServiceChange(index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="e.g., cert-manager"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Name for this service component
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Namespace
                      </label>
                      <input
                        type="text"
                        required
                        value={service.namespace}
                        onChange={(e) => handleServiceChange(index, 'namespace', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Kubernetes namespace where this service will be deployed
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Service Template*
                      </label>
                      <select
                        required
                        value={service.template}
                        onChange={(e) => handleServiceChange(index, 'template', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Select a template</option>
                        {Object.entries(templatesByCategory).map(([category, categoryTemplates]) => (
                          <optgroup key={category} label={category}>
                            {categoryTemplates.map(template => (
                              <option key={template.metadata.name} value={template.metadata.name}>
                                {template.metadata.name}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                      <p className="mt-1 text-xs text-gray-500">
                        Template defining this service
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Values (optional)
                      </label>
                      <textarea
                        rows={3}
                        value={service.values || ''}
                        onChange={(e) => handleServiceChange(index, 'values', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Helm values in YAML format"
                      ></textarea>
                      <p className="mt-1 text-xs text-gray-500">
                        Custom configuration values in YAML format
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              
              <button
                type="button"
                onClick={addService}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
              >
                + Add Another Service
              </button>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Link
              href="/services"
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
            >
              {isSubmitting ? 'Creating...' : 'Create Service'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

// Loading fallback component
function LoadingFallback() {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}

// Main page component with Suspense boundary
export default function CreateServicePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ServiceForm />
    </Suspense>
  );
} 