'use client';
import Button from '@/components/ui/Button';
import { ServiceTemplate } from '@/lib/k8s-client';
import { useState } from 'react';
import { toast } from 'sonner';

interface ServiceConfig {
  name: string;
  namespace: string;
  template: string;
  values?: string;
}

interface ServiceCreateFormProps {
  templates: ServiceTemplate[];
  createAction: (formData: FormData) => Promise<void>;
}

export function CreateServiceForm({
  templates,
  createAction
}: ServiceCreateFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    priority: 100,
    syncMode: 'Continuous',
    stopOnConflict: false,
    labelKeys: [''],
    labelValues: [''],
    services: [{ name: '', namespace: 'default', template: '', values: '' }]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    let newValue: any = value;
    if (type === 'checkbox' && 'checked' in e.target) {
      newValue = (e.target as HTMLInputElement).checked;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: newValue
    }));
  };

  const handleLabelChange = (index: number, isKey: boolean, value: string) => {
    setFormData((prev) => {
      const labelKeys = [...prev.labelKeys];
      const labelValues = [...prev.labelValues];
      if (isKey) labelKeys[index] = value;
      else labelValues[index] = value;
      return { ...prev, labelKeys, labelValues };
    });
  };

  const addLabel = () => {
    setFormData((prev) => ({
      ...prev,
      labelKeys: [...prev.labelKeys, ''],
      labelValues: [...prev.labelValues, '']
    }));
  };

  const removeLabel = (index: number) => {
    setFormData((prev) => {
      if (prev.labelKeys.length <= 1) return prev;
      const labelKeys = [...prev.labelKeys];
      const labelValues = [...prev.labelValues];
      labelKeys.splice(index, 1);
      labelValues.splice(index, 1);
      return { ...prev, labelKeys, labelValues };
    });
  };

  const handleServiceChange = (
    index: number,
    field: keyof ServiceConfig,
    value: string
  ) => {
    setFormData((prev) => {
      const services = [...prev.services];
      services[index] = { ...services[index], [field]: value };
      return { ...prev, services };
    });
  };

  const addService = () => {
    setFormData((prev) => ({
      ...prev,
      services: [
        ...prev.services,
        { name: '', namespace: 'default', template: '', values: '' }
      ]
    }));
  };

  const removeService = (index: number) => {
    setFormData((prev) => {
      if (prev.services.length <= 1) return prev;
      const services = [...prev.services];
      services.splice(index, 1);
      return { ...prev, services };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', formData.name);
      fd.append('priority', String(formData.priority));
      fd.append('syncMode', formData.syncMode);
      if (formData.stopOnConflict) fd.append('stopOnConflict', 'on');
      formData.labelKeys.forEach((key) => fd.append('labelKey', key));
      formData.labelValues.forEach((value) => fd.append('labelValue', value));
      formData.services.forEach((svc) => {
        fd.append('serviceName', svc.name);
        fd.append('serviceNamespace', svc.namespace);
        fd.append('serviceTemplate', svc.template);
        fd.append('serviceValues', svc.values || '');
      });
      await createAction(fd);
    } catch (err: any) {
      toast.error(err instanceof Error ? err.message : 'An error occurred');
      setIsSubmitting(false);
    }
  };

  // Group templates by category
  const getTemplatesByCategory = () => {
    const grouped: Record<string, ServiceTemplate[]> = {};
    templates.forEach((template) => {
      if (!template || !template.metadata || !template.metadata.name) return;
      const name = template.metadata.name;
      let category = 'Other';
      if (name.includes('cert-manager')) category = 'Certificate Management';
      else if (name.includes('ingress')) category = 'Ingress Controllers';
      else if (name.includes('dex')) category = 'Authentication';
      else if (name.includes('kof')) category = 'Observability';
      else if (name.includes('kyverno')) category = 'Policy Management';
      else if (name.includes('velero')) category = 'Backup & Restore';
      else if (name.includes('secrets')) category = 'Secret Management';
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(template);
    });
    return grouped;
  };
  const templatesByCategory = getTemplatesByCategory();

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium">Service Information</h2>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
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
              <label
                htmlFor="priority"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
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
                Higher values mean higher priority (1-2147483646, default is
                100)
              </p>
            </div>
            <div>
              <label
                htmlFor="syncMode"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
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
                <option value="Continuous">Continuous Sync</option>
                <option value="OneTime">One Time Only</option>
                <option value="ForceSync">Force Sync</option>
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
            <label
              htmlFor="stopOnConflict"
              className="ml-2 block text-sm text-gray-700"
            >
              Stop on Conflict
            </label>
            <p className="ml-2 text-xs text-gray-500">
              If enabled, deployment will stop after encountering the first
              conflict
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
            Select which clusters this service should be deployed to using label
            selectors. Clusters matching all these labels will receive the
            service.
          </p>
          {formData.labelKeys.map((key, index) => (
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
                  value={formData.labelValues[index]}
                  onChange={(e) =>
                    handleLabelChange(index, false, e.target.value)
                  }
                  placeholder="Label value"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => removeLabel(index)}
                disabled={formData.labelKeys.length <= 1}
              >
                ✕
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addLabel}
          >
            + Add Label
          </Button>
          <div className="mt-2 bg-blue-50 p-3 rounded-md">
            <p className="text-xs text-blue-800">
              <span className="font-medium">Tip:</span> Common cluster labels
              include 'environment' (e.g. prod, staging), and 'region' or
              'location'. Use label selectors to target specific clusters.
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
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => removeService(index)}
                  disabled={formData.services.length <= 1}
                >
                  Remove
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`serviceName-${index}`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Service Name*
                  </label>
                  <input
                    id={`serviceName-${index}`}
                    type="text"
                    required
                    value={service.name}
                    onChange={(e) =>
                      handleServiceChange(index, 'name', e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., cert-manager"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Name for this service component
                  </p>
                </div>
                <div>
                  <label
                    htmlFor={`serviceNamespace-${index}`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Namespace
                  </label>
                  <input
                    id={`serviceNamespace-${index}`}
                    type="text"
                    required
                    value={service.namespace}
                    onChange={(e) =>
                      handleServiceChange(index, 'namespace', e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Kubernetes namespace where this service will be deployed
                  </p>
                </div>
                <div>
                  <label
                    htmlFor={`serviceTemplate-${index}`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Service Template*
                  </label>
                  <select
                    id={`serviceTemplate-${index}`}
                    required
                    value={service.template}
                    onChange={(e) =>
                      handleServiceChange(index, 'template', e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select a template</option>
                    {Object.entries(templatesByCategory).map(
                      ([category, categoryTemplates]) => (
                        <optgroup key={category} label={category}>
                          {categoryTemplates.map((template) => (
                            <option
                              key={template.metadata.name}
                              value={template.metadata.name}
                            >
                              {template.metadata.name}
                            </option>
                          ))}
                        </optgroup>
                      )
                    )}
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    Template defining this service
                  </p>
                </div>
                <div>
                  <label
                    htmlFor={`serviceValues-${index}`}
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Values (optional)
                  </label>
                  <textarea
                    id={`serviceValues-${index}`}
                    rows={3}
                    value={service.values || ''}
                    onChange={(e) =>
                      handleServiceChange(index, 'values', e.target.value)
                    }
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
          <Button type="button" variant="secondary" onClick={addService}>
            + Add Another Service
          </Button>
        </div>
      </div>
      <div className="flex justify-end space-x-4">
        <Button href="/services" variant="secondary">
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          isLoading={isSubmitting}
        >
          Create Service
        </Button>
      </div>
    </form>
  );
}
