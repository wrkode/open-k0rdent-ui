import { ClusterTemplate } from '@/lib/k8s-client';
import {
  isAdoptedTemplate,
  isHostedControlPlaneTemplate
} from '@/lib/provider-utils';
import { ChevronDown, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import React, { useMemo, useState } from 'react';

// Helper function to get provider name from template
const getProviderFromTemplate = (template: ClusterTemplate): string => {
  const name = template.metadata.name;
  if (name.includes('aws-')) return 'AWS';
  if (name.includes('azure-')) return 'Azure';
  if (name.includes('gcp-')) return 'GCP';
  if (name.includes('vsphere-')) return 'vSphere';
  if (name.includes('openstack-')) return 'OpenStack';
  if (name.includes('docker-')) return 'Docker';
  if (name.includes('adopted-')) return 'None'; // Adoption doesn't have a provider
  return 'Other';
};

// Helper function to extract template version
const getTemplateVersion = (template: ClusterTemplate): string => {
  // Try to get version from status.chartVersion
  if (template.status?.chartVersion) {
    return template.status.chartVersion;
  }

  // Fallback: try to extract version from template name (e.g., aws-hosted-cp-0-2-1)
  const match = template.metadata.name.match(/(\d+-\d+-\d+)$/);
  if (match && match[1]) {
    return match[1].replace(/-/g, '.');
  }

  return '';
};

// Helper function to check if a template should be filtered out
// Filter out hosted control plane templates for Docker, GCP, and VMware
const shouldFilterTemplate = (template: ClusterTemplate): boolean => {
  const name = template.metadata.name;
  if (!isHostedControlPlaneTemplate(name)) return false;

  return (
    name.includes('docker-') ||
    name.includes('gcp-') ||
    name.includes('vsphere-')
  );
};

// Helper function to get template type and description
const getTemplateInfo = (template: ClusterTemplate) => {
  const name = template.metadata.name;

  if (isHostedControlPlaneTemplate(name)) {
    return {
      type: 'Hosted Control Plane',
      description: 'Control plane runs in management cluster',
      badge: 'HCP',
      badgeColor: 'bg-purple-100 text-purple-800'
    };
  }

  if (name.includes('eks-') || name.includes('aks-') || name.includes('gke-')) {
    return {
      type: 'Managed Service',
      description: 'Cloud provider managed Kubernetes',
      badge: 'Managed',
      badgeColor: 'bg-green-100 text-green-800'
    };
  }

  return {
    type: 'Standard Control Plane',
    description: 'Self-managed control plane nodes',
    badge: 'Standard',
    badgeColor: 'bg-blue-100 text-blue-800'
  };
};

interface ClusterTemplateSelectionProps {
  templates: ClusterTemplate[];
  selectedTemplate: string;
  onChange: (templateName: string) => void;
}

// Cloud provider icons with light and dark mode variants
const providerIcons: Record<string, { light: string; dark: string }> = {
  AWS: { light: '/icons/aws.svg', dark: '/icons/aws-dark.png' },
  Azure: { light: '/icons/azure.svg', dark: '/icons/azure.svg' },
  GCP: { light: '/icons/gcp.svg', dark: '/icons/gcp.svg' },
  vSphere: { light: '/icons/vmware.svg', dark: '/icons/vmware.svg' },
  OpenStack: {
    light: '/icons/openstack.svg',
    dark: '/icons/openstack-dark.svg'
  },
  Docker: { light: '/icons/docker.svg', dark: '/icons/docker.svg' },
  None: { light: '/icons/adopted.svg', dark: '/icons/adopted.svg' },
  Other: { light: '/icons/ssh.svg', dark: '/icons/ssh.svg' }
};

const ClusterTemplateSelection: React.FC<ClusterTemplateSelectionProps> = ({
  templates,
  selectedTemplate,
  onChange
}) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [expandedProviders, setExpandedProviders] = useState<Set<string>>(
    new Set()
  );

  // Effect to detect dark mode from document
  React.useEffect(() => {
    // Check for dark mode on initial render
    setIsDarkMode(document.documentElement.classList.contains('dark'));

    // Set up observer to monitor changes to dark mode
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          setIsDarkMode(document.documentElement.classList.contains('dark'));
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);

  // Get appropriate icon based on dark mode
  const getIconSrc = (provider: string) => {
    const iconSet = providerIcons[provider] || providerIcons['Other'];
    return isDarkMode ? iconSet.dark : iconSet.light;
  };

  // Toggle provider expansion
  const toggleProvider = (provider: string) => {
    const newExpanded = new Set(expandedProviders);
    if (newExpanded.has(provider)) {
      newExpanded.delete(provider);
    } else {
      newExpanded.add(provider);
    }
    setExpandedProviders(newExpanded);
  };

  // Organize templates by provider with all their variants
  const templatesByProvider = useMemo(() => {
    const providers: Record<string, ClusterTemplate[]> = {};

    templates.forEach((template) => {
      // Skip adoption templates entirely
      if (isAdoptedTemplate(template.metadata.name)) {
        return;
      }

      // Skip filtered hosted control plane templates
      if (shouldFilterTemplate(template)) {
        return;
      }

      const provider = getProviderFromTemplate(template);

      if (!providers[provider]) {
        providers[provider] = [];
      }

      providers[provider].push(template);
    });

    // Sort templates within each provider by type and version
    Object.keys(providers).forEach((provider) => {
      providers[provider].sort((a, b) => {
        // First sort by type (hosted, managed, standard)
        const aInfo = getTemplateInfo(a);
        const bInfo = getTemplateInfo(b);

        if (aInfo.type !== bInfo.type) {
          const typeOrder = [
            'Hosted Control Plane',
            'Managed Service',
            'Standard Control Plane'
          ];
          return typeOrder.indexOf(aInfo.type) - typeOrder.indexOf(bInfo.type);
        }

        // Then sort by version (newest first)
        const aVersion = getTemplateVersion(a);
        const bVersion = getTemplateVersion(b);
        return bVersion.localeCompare(aVersion);
      });
    });

    return providers;
  }, [templates]);

  // Auto-expand provider if a template from it is selected
  React.useEffect(() => {
    if (selectedTemplate) {
      const selectedProvider = Object.entries(templatesByProvider).find(
        (
          [_, templates] // eslint-disable-line @typescript-eslint/no-unused-vars
        ) => templates.some((t) => t.metadata.name === selectedTemplate)
      )?.[0];

      if (selectedProvider && !expandedProviders.has(selectedProvider)) {
        setExpandedProviders((prev) => new Set([...prev, selectedProvider]));
      }
    }
  }, [selectedTemplate, templatesByProvider, expandedProviders]);

  return (
    <div>
      <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
        Cluster Template*
      </p>

      <div className="space-y-3">
        {Object.entries(templatesByProvider).map(
          ([provider, providerTemplates]) => {
            const isExpanded = expandedProviders.has(provider);
            const hasSelectedTemplate = providerTemplates.some(
              (t) => t.metadata.name === selectedTemplate
            );

            return (
              <div
                key={provider}
                className={`border rounded-lg bg-white dark:bg-gray-800 transition-all ${
                  hasSelectedTemplate
                    ? 'border-blue-300 dark:border-blue-600'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                {/* Provider Header - Clickable */}
                <button
                  type="button"
                  onClick={() => toggleProvider(provider)}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-12 relative flex items-center justify-center">
                      <Image
                        src={getIconSrc(provider)}
                        alt={provider}
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                    <div className="text-left">
                      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                        {provider}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {providerTemplates.length} template
                        {providerTemplates.length !== 1 ? 's' : ''} available
                      </p>
                    </div>
                    {hasSelectedTemplate && (
                      <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        Selected
                      </span>
                    )}
                  </div>

                  <div className="flex items-center">
                    {isExpanded ? (
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </button>

                {/* Template Options - Collapsible */}
                {isExpanded && (
                  <div className="px-4 pb-4">
                    <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {providerTemplates.map((template) => {
                          const isSelected =
                            template.metadata.name === selectedTemplate;
                          const version = getTemplateVersion(template);
                          const templateInfo = getTemplateInfo(template);

                          return (
                            // TODO: Make it tabbable
                            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                            <div // eslint-disable-line jsx-a11y/no-static-element-interactions
                              key={template.metadata.name}
                              onClick={() => onChange(template.metadata.name)}
                              className={`border rounded-lg p-3 cursor-pointer transition-all hover:shadow-md ${
                                isSelected
                                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500'
                                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                              }`}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <span
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${templateInfo.badgeColor}`}
                                >
                                  {templateInfo.badge}
                                </span>
                                {version && (
                                  <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                                    v{version}
                                  </span>
                                )}
                              </div>

                              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-1 text-sm">
                                {templateInfo.type}
                              </h4>

                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                                {templateInfo.description}
                              </p>

                              {template.status?.description && (
                                <p className="text-xs text-gray-500 dark:text-gray-500">
                                  {template.status.description}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          }
        )}
      </div>

      {!selectedTemplate && (
        <p className="text-sm text-red-600 mt-3">Please select a template</p>
      )}
    </div>
  );
};

export default ClusterTemplateSelection;
