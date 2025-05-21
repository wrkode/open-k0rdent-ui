import React, { useMemo, useState } from 'react';
import { ClusterTemplate } from '@/lib/k8s-client';
import { isAdoptedTemplate, isHostedControlPlaneTemplate } from '@/lib/provider-utils';
import Image from 'next/image';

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
// Filter out hosted control plane templates for Azure, Docker, GCP, and VMware
const shouldFilterTemplate = (template: ClusterTemplate): boolean => {
  const name = template.metadata.name;
  if (!isHostedControlPlaneTemplate(name)) return false;
  
  return (
    name.includes('azure-') || 
    name.includes('docker-') || 
    name.includes('gcp-') || 
    name.includes('vsphere-')
  );
};

// Helper function to categorize templates
const getTemplateCategory = (template: ClusterTemplate): string => {
  const name = template.metadata.name;
  if (isHostedControlPlaneTemplate(name)) return 'Hosted Control Plane';
  if (isAdoptedTemplate(name)) return 'Adopt Existing Cluster';
  if (name.includes('eks-') || name.includes('aks-') || name.includes('gke-')) return 'Managed Service';
  return 'Standard Control Plane';
};

interface ClusterTemplateSelectionProps {
  templates: ClusterTemplate[];
  selectedTemplate: string;
  onChange: (templateName: string) => void;
}

// Cloud provider icons with light and dark mode variants
const providerIcons: Record<string, { light: string; dark: string }> = {
  'AWS': { light: '/icons/aws.svg', dark: '/icons/aws-dark.png' },
  'Azure': { light: '/icons/azure.svg', dark: '/icons/azure.svg' },
  'GCP': { light: '/icons/gcp.svg', dark: '/icons/gcp.svg' },
  'vSphere': { light: '/icons/vmware.svg', dark: '/icons/vmware.svg' },
  'OpenStack': { light: '/icons/openstack.svg', dark: '/icons/openstack-dark.svg' },
  'Docker': { light: '/icons/docker.svg', dark: '/icons/docker.svg' },
  'None': { light: '/icons/adopted.svg', dark: '/icons/adopted.svg' },
  'Other': { light: '/icons/ssh.svg', dark: '/icons/ssh.svg' }
};

const ClusterTemplateSelection: React.FC<ClusterTemplateSelectionProps> = ({
  templates,
  selectedTemplate,
  onChange,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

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

  // Debug log the templates
  React.useEffect(() => {
    console.log('All templates:', templates);
    // Log templates by name to check for openstack
    console.log('Template names:', templates.map(t => t.metadata.name));
    // Check templates validity status
    console.log('Templates validity:', templates.map(t => ({ 
      name: t.metadata.name, 
      valid: t.status?.valid 
    })));
  }, [templates]);

  // Filter out adopted templates and organize remaining by category and provider
  const categorizedTemplates = useMemo(() => {
    const categories: Record<string, Record<string, ClusterTemplate[]>> = {};
    
    templates.forEach(template => {
      // Skip adoption templates entirely
      if (isAdoptedTemplate(template.metadata.name)) {
        return;
      }
      
      // Skip hosted control plane templates for Azure, Docker, GCP, and VMware
      if (shouldFilterTemplate(template)) {
        return;
      }
      
      const category = getTemplateCategory(template);
      const provider = getProviderFromTemplate(template);
      
      // Debug for OpenStack specifically
      if (template.metadata.name.includes('openstack')) {
        console.log('Found OpenStack template:', {
          name: template.metadata.name,
          category,
          provider,
          valid: template.status?.valid
        });
      }
      
      if (!categories[category]) {
        categories[category] = {};
      }
      
      if (!categories[category][provider]) {
        categories[category][provider] = [];
      }
      
      categories[category][provider].push(template);
    });
    
    // Log the categories and providers after processing
    console.log('Categories after processing:', Object.keys(categories));
    Object.entries(categories).forEach(([category, providers]) => {
      console.log(`Category ${category} has providers:`, Object.keys(providers));
    });
    
    return categories;
  }, [templates]);

  // Get unique categories
  const categories = useMemo(() => {
    return Object.keys(categorizedTemplates).sort();
  }, [categorizedTemplates]);

  // Initialize selected category if not set
  React.useEffect(() => {
    if (!selectedCategory && categories.length > 0) {
      setSelectedCategory(categories[0]);
    }
  }, [categories, selectedCategory]);

  // Get providers for the selected category
  const providersInCategory = useMemo(() => {
    if (!selectedCategory || !categorizedTemplates[selectedCategory]) return {};
    return categorizedTemplates[selectedCategory];
  }, [selectedCategory, categorizedTemplates]);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Cluster Template*
      </label>
      
      {/* Category Selection Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {categories.map(category => (
          <button
            key={category}
            type="button"
            className={`px-4 py-2 text-sm font-medium ${
              selectedCategory === category
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      
      {/* Template Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {Object.entries(providersInCategory).flatMap(([provider, providerTemplates]) =>
          providerTemplates.map(template => {
            const isSelected = template.metadata.name === selectedTemplate;
            const version = getTemplateVersion(template);
            
            return (
              <div
                key={template.metadata.name}
                onClick={() => onChange(template.metadata.name)}
                className={`border border-gray-200 rounded p-4 flex flex-col items-center h-24 cursor-pointer hover:border-gray-300 ${
                  isSelected ? 'border-blue-500 ring-1 ring-blue-500' : ''
                }`}
              >
                <div className="h-10 w-32 relative flex items-center justify-center">
                  <Image
                    src={getIconSrc(provider)}
                    alt={provider}
                    fill
                    sizes="128px"
                    className="object-contain"
                    style={{ objectPosition: 'center' }}
                  />
                </div>
                {version && (
                  <div className="mt-2 text-xs font-bold text-gray-400">
                    v{version}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
      
      {!selectedTemplate && (
        <p className="text-sm text-red-600 mt-2">Please select a template</p>
      )}
    </div>
  );
};

export default ClusterTemplateSelection; 