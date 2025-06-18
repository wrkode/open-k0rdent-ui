'use client';

import BackLink from '@/components/ui/BackLink';
import Button from '@/components/ui/Button';
import { type ServiceTemplate } from '@/lib/k8s-client';
import { createService } from '@/lib/services/create.server';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { toast } from 'sonner';

interface ServiceCreateFormProps {
  templates: ServiceTemplate[];
}

export default function ServiceCreateForm({
  templates
}: ServiceCreateFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedTemplate = searchParams.get('template');
  const formRef = useRef<HTMLFormElement>(null);

  // Uncontrolled form state
  const [isPending, startTransition] = useTransition();

  // For dynamic fields
  const [serviceCount, setServiceCount] = useState(1);
  const [labelCount, setLabelCount] = useState(1);

  const handleAddService = () => setServiceCount((c) => c + 1);
  const handleRemoveService = () => setServiceCount((c) => (c > 1 ? c - 1 : 1));
  const handleAddLabel = () => setLabelCount((c) => c + 1);
  const handleRemoveLabel = () => setLabelCount((c) => (c > 1 ? c - 1 : 1));

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    // Gather dynamic fields for services and labels
    const services: any[] = [];
    for (let i = 0; i < serviceCount; i++) {
      const name = formData.get(`service-name-${i}`)?.toString().trim() || '';
      const namespace =
        formData.get(`service-namespace-${i}`)?.toString().trim() || 'default';
      const template =
        formData.get(`service-template-${i}`)?.toString().trim() || '';
      const values = formData.get(`service-values-${i}`)?.toString() || '';
      if (name && template) {
        services.push({ name, namespace, template, values });
      }
    }
    const labels: Record<string, string> = {};
    for (let i = 0; i < labelCount; i++) {
      const key = formData.get(`label-key-${i}`)?.toString().trim();
      const value = formData.get(`label-value-${i}`)?.toString().trim();
      if (key && value) {
        labels[key] = value;
      }
    }
    // Set these as JSON for the server action
    formData.set('services', JSON.stringify(services));
    formData.set('labelSelector', JSON.stringify(labels));

    startTransition(async () => {
      const result = await createService(formData);
      if (result.success) {
        toast.success('Service created successfully');
        router.push('/services');
      } else {
        toast.error(result.error || 'Failed to create service');
      }
    });
  };

  if (!templates) {
    return null;
  }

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
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Create New Service</h1>
        <BackLink href="/services">Back to Services</BackLink>
      </div>
      {templates.length === 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 text-center">
            <h2 className="text-xl font-medium text-gray-900 mb-4">
              No Service Templates Available
            </h2>
            <p className="text-gray-600 mb-6">
              You need to create a service template before you can create a
              multi-cluster service.
            </p>
            <Button href="/servicetemplates/create" variant="primary">
              Create Service Template
            </Button>
          </div>
        </div>
      ) : (
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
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
                    defaultValue={100}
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
                    defaultValue="Continuous"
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
                Select which clusters this service should be deployed to using
                label selectors. Clusters matching all these labels will receive
                the service.
              </p>
              {[...Array(labelCount)].map((_, i) => (
                <div key={i} className="flex items-center space-x-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      name={`label-key-${i}`}
                      placeholder="Label key"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      name={`label-value-${i}`}
                      placeholder="Label value"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={handleRemoveLabel}
                    disabled={labelCount <= 1}
                  >
                    ✕
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleAddLabel}
              >
                + Add Label
              </Button>
              <div className="mt-2 bg-blue-50 p-3 rounded-md">
                <p className="text-xs text-blue-800">
                  <span className="font-medium">Tip:</span> Common cluster
                  labels include 'environment' (e.g. prod, staging), and
                  'region' or 'location'. Use label selectors to target specific
                  clusters.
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
              {[...Array(serviceCount)].map((_, i) => (
                <div key={i} className="p-4 border rounded-lg bg-gray-50">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-md font-medium">Service #{i + 1}</h3>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={handleRemoveService}
                      disabled={serviceCount <= 1}
                    >
                      Remove
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor={`service-name-${i}`}
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Service Name*
                      </label>
                      <input
                        id={`service-name-${i}`}
                        name={`service-name-${i}`}
                        type="text"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="e.g., cert-manager"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Name for this service component
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor={`service-namespace-${i}`}
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Namespace
                      </label>
                      <input
                        id={`service-namespace-${i}`}
                        name={`service-namespace-${i}`}
                        type="text"
                        required
                        defaultValue="default"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Kubernetes namespace where this service will be deployed
                      </p>
                    </div>
                    <div>
                      <label
                        htmlFor={`service-template-${i}`}
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Service Template*
                      </label>
                      <select
                        id={`service-template-${i}`}
                        name={`service-template-${i}`}
                        required
                        defaultValue={preselectedTemplate || ''}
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
                        htmlFor={`service-values-${i}`}
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Values (optional)
                      </label>
                      <textarea
                        id={`service-values-${i}`}
                        name={`service-values-${i}`}
                        rows={3}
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
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddService}
              >
                + Add Another Service
              </Button>
            </div>
          </div>
          <div className="flex justify-end space-x-4">
            <Button href="/services" variant="secondary">
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isPending}>
              {isPending ? 'Creating...' : 'Create Service'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
