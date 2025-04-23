// Provider-specific utility functions and types
export type CloudProvider = 
  | 'aws' 
  | 'azure' 
  | 'gcp' 
  | 'vsphere' 
  | 'openstack' 
  | 'docker'
  | 'unknown';

export type TemplateType = 
  | 'hosted-cp' 
  | 'standalone-cp' 
  | 'managed' 
  | 'adopted' 
  | 'remote'
  | 'unknown';

export interface ProviderInfo {
  provider: CloudProvider;
  type: TemplateType;
  version: string;
}

/**
 * Extracts provider and deployment type information from a template name
 */
export function getProviderInfoFromTemplate(templateName: string): { provider: string, type: string } {
  // Initialize with defaults
  let provider = 'unknown';
  let type = 'unknown';
  
  // Check for adoption templates
  if (templateName.includes('adopted-')) {
    return { provider: 'adopted', type: 'adopted' };
  }
  
  // Check for remote templates
  if (templateName.includes('remote-')) {
    return { provider: 'remote', type: 'remote' };
  }
  
  // Check for hosted control plane templates
  if (templateName.includes('hosted-cp-')) {
    // Extract provider from hosted control plane templates
    if (templateName.includes('aws-')) {
      provider = 'aws';
    } else if (templateName.includes('azure-')) {
      provider = 'azure';
    }
    
    return { provider, type: 'hosted-cp' };
  }
  
  // Extract provider from regular templates
  if (templateName.includes('aws-')) {
    provider = 'aws';
  } else if (templateName.includes('azure-')) {
    provider = 'azure';
  } else if (templateName.includes('gcp-')) {
    provider = 'gcp';
  } else if (templateName.includes('vsphere-')) {
    provider = 'vsphere';
  } else if (templateName.includes('openstack-')) {
    provider = 'openstack';
  } else if (templateName.includes('docker-')) {
    provider = 'docker';
  }
  
  // Determine type for regular templates
  if (templateName.includes('eks-') || templateName.includes('aks-') || templateName.includes('gke-')) {
    type = 'managed';
  } else {
    type = 'standalone-cp';
  }
  
  return { provider, type };
}

/**
 * Checks if a template is for adopting an existing cluster
 */
export function isAdoptedTemplate(templateName: string): boolean {
  return templateName.includes('adopted-');
}

/**
 * Checks if a template is for a hosted control plane deployment
 */
export function isHostedControlPlaneTemplate(templateName: string): boolean {
  return templateName.includes('hosted-cp-');
}

/**
 * Get common instance types/sizes for a provider
 */
export function getInstanceOptions(provider: CloudProvider): { value: string; label: string }[] {
  switch (provider) {
    case 'aws':
      return [
        { value: '', label: 'Default (t3.medium)' },
        { value: 't3.medium', label: 't3.medium' },
        { value: 't3.large', label: 't3.large' },
        { value: 'm5.large', label: 'm5.large' },
        { value: 'm5.xlarge', label: 'm5.xlarge' },
        { value: 'c5.large', label: 'c5.large' },
        { value: 'c5.xlarge', label: 'c5.xlarge' }
      ];
    case 'azure':
      return [
        { value: '', label: 'Default (Standard_D2s_v3)' },
        { value: 'Standard_D2s_v3', label: 'Standard_D2s_v3' },
        { value: 'Standard_D4s_v3', label: 'Standard_D4s_v3' },
        { value: 'Standard_D8s_v3', label: 'Standard_D8s_v3' },
        { value: 'Standard_B2ms', label: 'Standard_B2ms' },
        { value: 'Standard_B4ms', label: 'Standard_B4ms' }
      ];
    case 'gcp':
      return [
        { value: '', label: 'Default (e2-medium)' },
        { value: 'e2-medium', label: 'e2-medium' },
        { value: 'e2-standard-2', label: 'e2-standard-2' },
        { value: 'e2-standard-4', label: 'e2-standard-4' },
        { value: 'n1-standard-2', label: 'n1-standard-2' },
        { value: 'n1-standard-4', label: 'n1-standard-4' }
      ];
    case 'vsphere':
      // VSphere doesn't use instance types in the same way, typically uses CPU/memory settings
      return [];
    case 'openstack':
      return [
        { value: '', label: 'Default (m1.medium)' },
        { value: 'm1.small', label: 'm1.small' },
        { value: 'm1.medium', label: 'm1.medium' },
        { value: 'm1.large', label: 'm1.large' },
        { value: 'm1.xlarge', label: 'm1.xlarge' }
      ];
    default:
      return [];
  }
}

/**
 * Get region options for a provider
 */
export function getRegionOptions(provider: CloudProvider): { value: string; label: string }[] {
  switch (provider) {
    case 'aws':
      return [
        { value: '', label: 'Select a region' },
        { value: 'us-east-1', label: 'US East (N. Virginia)' },
        { value: 'us-east-2', label: 'US East (Ohio)' },
        { value: 'us-west-1', label: 'US West (N. California)' },
        { value: 'us-west-2', label: 'US West (Oregon)' },
        { value: 'eu-west-1', label: 'EU (Ireland)' },
        { value: 'eu-central-1', label: 'EU (Frankfurt)' },
        { value: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)' },
        { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' }
      ];
    case 'azure':
      return [
        { value: '', label: 'Select a location' },
        { value: 'eastus', label: 'East US' },
        { value: 'eastus2', label: 'East US 2' },
        { value: 'westus', label: 'West US' },
        { value: 'westus2', label: 'West US 2' },
        { value: 'westeurope', label: 'West Europe' },
        { value: 'northeurope', label: 'North Europe' }
      ];
    case 'gcp':
      return [
        { value: '', label: 'Select a region' },
        { value: 'us-central1', label: 'Iowa (us-central1)' },
        { value: 'us-east1', label: 'South Carolina (us-east1)' },
        { value: 'us-east4', label: 'Northern Virginia (us-east4)' },
        { value: 'us-west1', label: 'Oregon (us-west1)' },
        { value: 'europe-west1', label: 'Belgium (europe-west1)' },
        { value: 'europe-west3', label: 'Frankfurt (europe-west3)' },
        { value: 'asia-east1', label: 'Taiwan (asia-east1)' },
        { value: 'asia-southeast1', label: 'Singapore (asia-southeast1)' }
      ];
    default:
      return [];
  }
}

/**
 * Gets the provider icon path based on the template name
 */
export function getProviderIconPath(templateName: string, isDarkMode: boolean = false): string {
  const { provider } = getProviderInfoFromTemplate(templateName);
  
  switch (provider) {
    case 'aws':
      return isDarkMode && provider === 'aws' ? '/icons/aws-dark.png' : '/icons/aws.svg';
    case 'azure':
      return '/icons/azure.svg';
    case 'gcp':
      return '/icons/gcp.svg';
    case 'vsphere':
      return '/icons/vmware.svg';
    case 'openstack':
      return '/icons/openstack.svg';
    case 'docker':
      return '/icons/docker.svg';
    case 'adopted':
      return '/icons/kubernetes.svg';
    default:
      return '/icons/kubernetes.svg'; // Fallback to generic Kubernetes icon
  }
} 