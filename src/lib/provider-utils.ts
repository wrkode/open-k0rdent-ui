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
export function getProviderInfoFromTemplate(templateName: string): {
  provider: string;
  type: string;
} {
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
  if (
    templateName.includes('eks-') ||
    templateName.includes('aks-') ||
    templateName.includes('gke-')
  ) {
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
export function getInstanceOptions(
  provider: CloudProvider
): { value: string; label: string }[] {
  switch (provider) {
    case 'aws':
      return [
        { value: '', label: 'Default (t3.medium)' },
        // General Purpose - T3 (Burstable)
        { value: 't3.nano', label: 't3.nano (0.5 vCPU, 0.5 GB RAM)' },
        { value: 't3.micro', label: 't3.micro (2 vCPU, 1 GB RAM)' },
        { value: 't3.small', label: 't3.small (2 vCPU, 2 GB RAM)' },
        { value: 't3.medium', label: 't3.medium (2 vCPU, 4 GB RAM)' },
        { value: 't3.large', label: 't3.large (2 vCPU, 8 GB RAM)' },
        { value: 't3.xlarge', label: 't3.xlarge (4 vCPU, 16 GB RAM)' },
        { value: 't3.2xlarge', label: 't3.2xlarge (8 vCPU, 32 GB RAM)' },
        // General Purpose - T3a (AMD)
        { value: 't3a.medium', label: 't3a.medium (2 vCPU, 4 GB RAM)' },
        { value: 't3a.large', label: 't3a.large (2 vCPU, 8 GB RAM)' },
        { value: 't3a.xlarge', label: 't3a.xlarge (4 vCPU, 16 GB RAM)' },
        { value: 't3a.2xlarge', label: 't3a.2xlarge (8 vCPU, 32 GB RAM)' },
        // General Purpose - M5
        { value: 'm5.large', label: 'm5.large (2 vCPU, 8 GB RAM)' },
        { value: 'm5.xlarge', label: 'm5.xlarge (4 vCPU, 16 GB RAM)' },
        { value: 'm5.2xlarge', label: 'm5.2xlarge (8 vCPU, 32 GB RAM)' },
        { value: 'm5.4xlarge', label: 'm5.4xlarge (16 vCPU, 64 GB RAM)' },
        { value: 'm5.8xlarge', label: 'm5.8xlarge (32 vCPU, 128 GB RAM)' },
        // General Purpose - M5a (AMD)
        { value: 'm5a.large', label: 'm5a.large (2 vCPU, 8 GB RAM)' },
        { value: 'm5a.xlarge', label: 'm5a.xlarge (4 vCPU, 16 GB RAM)' },
        { value: 'm5a.2xlarge', label: 'm5a.2xlarge (8 vCPU, 32 GB RAM)' },
        { value: 'm5a.4xlarge', label: 'm5a.4xlarge (16 vCPU, 64 GB RAM)' },
        // General Purpose - M6i (Latest generation)
        { value: 'm6i.large', label: 'm6i.large (2 vCPU, 8 GB RAM)' },
        { value: 'm6i.xlarge', label: 'm6i.xlarge (4 vCPU, 16 GB RAM)' },
        { value: 'm6i.2xlarge', label: 'm6i.2xlarge (8 vCPU, 32 GB RAM)' },
        { value: 'm6i.4xlarge', label: 'm6i.4xlarge (16 vCPU, 64 GB RAM)' },
        // Compute Optimized - C5
        { value: 'c5.large', label: 'c5.large (2 vCPU, 4 GB RAM)' },
        { value: 'c5.xlarge', label: 'c5.xlarge (4 vCPU, 8 GB RAM)' },
        { value: 'c5.2xlarge', label: 'c5.2xlarge (8 vCPU, 16 GB RAM)' },
        { value: 'c5.4xlarge', label: 'c5.4xlarge (16 vCPU, 32 GB RAM)' },
        // Compute Optimized - C6i (Latest generation)
        { value: 'c6i.large', label: 'c6i.large (2 vCPU, 4 GB RAM)' },
        { value: 'c6i.xlarge', label: 'c6i.xlarge (4 vCPU, 8 GB RAM)' },
        { value: 'c6i.2xlarge', label: 'c6i.2xlarge (8 vCPU, 16 GB RAM)' },
        { value: 'c6i.4xlarge', label: 'c6i.4xlarge (16 vCPU, 32 GB RAM)' },
        // Memory Optimized - R5
        { value: 'r5.large', label: 'r5.large (2 vCPU, 16 GB RAM)' },
        { value: 'r5.xlarge', label: 'r5.xlarge (4 vCPU, 32 GB RAM)' },
        { value: 'r5.2xlarge', label: 'r5.2xlarge (8 vCPU, 64 GB RAM)' },
        { value: 'r5.4xlarge', label: 'r5.4xlarge (16 vCPU, 128 GB RAM)' }
      ];
    case 'azure':
      return [
        { value: '', label: 'Default (Standard_D2s_v3)' },
        // B-series (Burstable)
        { value: 'Standard_B1s', label: 'Standard_B1s (1 vCPU, 1 GB RAM)' },
        { value: 'Standard_B1ms', label: 'Standard_B1ms (1 vCPU, 2 GB RAM)' },
        { value: 'Standard_B2s', label: 'Standard_B2s (2 vCPU, 4 GB RAM)' },
        { value: 'Standard_B2ms', label: 'Standard_B2ms (2 vCPU, 8 GB RAM)' },
        { value: 'Standard_B4ms', label: 'Standard_B4ms (4 vCPU, 16 GB RAM)' },
        { value: 'Standard_B8ms', label: 'Standard_B8ms (8 vCPU, 32 GB RAM)' },
        // D-series v3 (General Purpose)
        {
          value: 'Standard_D2s_v3',
          label: 'Standard_D2s_v3 (2 vCPU, 8 GB RAM)'
        },
        {
          value: 'Standard_D4s_v3',
          label: 'Standard_D4s_v3 (4 vCPU, 16 GB RAM)'
        },
        {
          value: 'Standard_D8s_v3',
          label: 'Standard_D8s_v3 (8 vCPU, 32 GB RAM)'
        },
        {
          value: 'Standard_D16s_v3',
          label: 'Standard_D16s_v3 (16 vCPU, 64 GB RAM)'
        },
        {
          value: 'Standard_D32s_v3',
          label: 'Standard_D32s_v3 (32 vCPU, 128 GB RAM)'
        },
        // D-series v4 (Latest Generation)
        {
          value: 'Standard_D2s_v4',
          label: 'Standard_D2s_v4 (2 vCPU, 8 GB RAM)'
        },
        {
          value: 'Standard_D4s_v4',
          label: 'Standard_D4s_v4 (4 vCPU, 16 GB RAM)'
        },
        {
          value: 'Standard_D8s_v4',
          label: 'Standard_D8s_v4 (8 vCPU, 32 GB RAM)'
        },
        {
          value: 'Standard_D16s_v4',
          label: 'Standard_D16s_v4 (16 vCPU, 64 GB RAM)'
        },
        // D-series v5 (Latest Generation)
        {
          value: 'Standard_D2s_v5',
          label: 'Standard_D2s_v5 (2 vCPU, 8 GB RAM)'
        },
        {
          value: 'Standard_D4s_v5',
          label: 'Standard_D4s_v5 (4 vCPU, 16 GB RAM)'
        },
        {
          value: 'Standard_D8s_v5',
          label: 'Standard_D8s_v5 (8 vCPU, 32 GB RAM)'
        },
        {
          value: 'Standard_D16s_v5',
          label: 'Standard_D16s_v5 (16 vCPU, 64 GB RAM)'
        },
        // E-series (Memory Optimized)
        {
          value: 'Standard_E2s_v3',
          label: 'Standard_E2s_v3 (2 vCPU, 16 GB RAM)'
        },
        {
          value: 'Standard_E4s_v3',
          label: 'Standard_E4s_v3 (4 vCPU, 32 GB RAM)'
        },
        {
          value: 'Standard_E8s_v3',
          label: 'Standard_E8s_v3 (8 vCPU, 64 GB RAM)'
        },
        {
          value: 'Standard_E16s_v3',
          label: 'Standard_E16s_v3 (16 vCPU, 128 GB RAM)'
        },
        // F-series (Compute Optimized)
        {
          value: 'Standard_F2s_v2',
          label: 'Standard_F2s_v2 (2 vCPU, 4 GB RAM)'
        },
        {
          value: 'Standard_F4s_v2',
          label: 'Standard_F4s_v2 (4 vCPU, 8 GB RAM)'
        },
        {
          value: 'Standard_F8s_v2',
          label: 'Standard_F8s_v2 (8 vCPU, 16 GB RAM)'
        },
        {
          value: 'Standard_F16s_v2',
          label: 'Standard_F16s_v2 (16 vCPU, 32 GB RAM)'
        }
      ];
    case 'gcp':
      return [
        { value: '', label: 'Default (e2-medium)' },
        // E2 (Cost-optimized)
        { value: 'e2-micro', label: 'e2-micro (0.25-2 vCPU, 1 GB RAM)' },
        { value: 'e2-small', label: 'e2-small (0.5-2 vCPU, 2 GB RAM)' },
        { value: 'e2-medium', label: 'e2-medium (1-2 vCPU, 4 GB RAM)' },
        { value: 'e2-standard-2', label: 'e2-standard-2 (2 vCPU, 8 GB RAM)' },
        { value: 'e2-standard-4', label: 'e2-standard-4 (4 vCPU, 16 GB RAM)' },
        { value: 'e2-standard-8', label: 'e2-standard-8 (8 vCPU, 32 GB RAM)' },
        {
          value: 'e2-standard-16',
          label: 'e2-standard-16 (16 vCPU, 64 GB RAM)'
        },
        // N1 (First generation, balanced)
        {
          value: 'n1-standard-1',
          label: 'n1-standard-1 (1 vCPU, 3.75 GB RAM)'
        },
        { value: 'n1-standard-2', label: 'n1-standard-2 (2 vCPU, 7.5 GB RAM)' },
        { value: 'n1-standard-4', label: 'n1-standard-4 (4 vCPU, 15 GB RAM)' },
        { value: 'n1-standard-8', label: 'n1-standard-8 (8 vCPU, 30 GB RAM)' },
        {
          value: 'n1-standard-16',
          label: 'n1-standard-16 (16 vCPU, 60 GB RAM)'
        },
        // N2 (Second generation, balanced)
        { value: 'n2-standard-2', label: 'n2-standard-2 (2 vCPU, 8 GB RAM)' },
        { value: 'n2-standard-4', label: 'n2-standard-4 (4 vCPU, 16 GB RAM)' },
        { value: 'n2-standard-8', label: 'n2-standard-8 (8 vCPU, 32 GB RAM)' },
        {
          value: 'n2-standard-16',
          label: 'n2-standard-16 (16 vCPU, 64 GB RAM)'
        },
        {
          value: 'n2-standard-32',
          label: 'n2-standard-32 (32 vCPU, 128 GB RAM)'
        },
        // N2D (AMD, second generation)
        { value: 'n2d-standard-2', label: 'n2d-standard-2 (2 vCPU, 8 GB RAM)' },
        {
          value: 'n2d-standard-4',
          label: 'n2d-standard-4 (4 vCPU, 16 GB RAM)'
        },
        {
          value: 'n2d-standard-8',
          label: 'n2d-standard-8 (8 vCPU, 32 GB RAM)'
        },
        {
          value: 'n2d-standard-16',
          label: 'n2d-standard-16 (16 vCPU, 64 GB RAM)'
        },
        // C2 (Compute optimized)
        { value: 'c2-standard-4', label: 'c2-standard-4 (4 vCPU, 16 GB RAM)' },
        { value: 'c2-standard-8', label: 'c2-standard-8 (8 vCPU, 32 GB RAM)' },
        {
          value: 'c2-standard-16',
          label: 'c2-standard-16 (16 vCPU, 64 GB RAM)'
        },
        {
          value: 'c2-standard-30',
          label: 'c2-standard-30 (30 vCPU, 120 GB RAM)'
        },
        // Memory optimized
        { value: 'n1-highmem-2', label: 'n1-highmem-2 (2 vCPU, 13 GB RAM)' },
        { value: 'n1-highmem-4', label: 'n1-highmem-4 (4 vCPU, 26 GB RAM)' },
        { value: 'n1-highmem-8', label: 'n1-highmem-8 (8 vCPU, 52 GB RAM)' },
        { value: 'n2-highmem-2', label: 'n2-highmem-2 (2 vCPU, 16 GB RAM)' },
        { value: 'n2-highmem-4', label: 'n2-highmem-4 (4 vCPU, 32 GB RAM)' },
        { value: 'n2-highmem-8', label: 'n2-highmem-8 (8 vCPU, 64 GB RAM)' }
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
export function getRegionOptions(
  provider: CloudProvider
): { value: string; label: string }[] {
  switch (provider) {
    case 'aws':
      return [
        { value: '', label: 'Select a region' },
        // US Regions
        { value: 'us-east-1', label: 'US East (N. Virginia)' },
        { value: 'us-east-2', label: 'US East (Ohio)' },
        { value: 'us-west-1', label: 'US West (N. California)' },
        { value: 'us-west-2', label: 'US West (Oregon)' },
        // Canada
        { value: 'ca-central-1', label: 'Canada (Central)' },
        { value: 'ca-west-1', label: 'Canada (West)' },
        // Europe
        { value: 'eu-west-1', label: 'Europe (Ireland)' },
        { value: 'eu-west-2', label: 'Europe (London)' },
        { value: 'eu-west-3', label: 'Europe (Paris)' },
        { value: 'eu-central-1', label: 'Europe (Frankfurt)' },
        { value: 'eu-central-2', label: 'Europe (Zurich)' },
        { value: 'eu-north-1', label: 'Europe (Stockholm)' },
        { value: 'eu-south-1', label: 'Europe (Milan)' },
        { value: 'eu-south-2', label: 'Europe (Spain)' },
        // Asia Pacific
        { value: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)' },
        { value: 'ap-northeast-2', label: 'Asia Pacific (Seoul)' },
        { value: 'ap-northeast-3', label: 'Asia Pacific (Osaka)' },
        { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' },
        { value: 'ap-southeast-2', label: 'Asia Pacific (Sydney)' },
        { value: 'ap-southeast-3', label: 'Asia Pacific (Jakarta)' },
        { value: 'ap-southeast-4', label: 'Asia Pacific (Melbourne)' },
        { value: 'ap-south-1', label: 'Asia Pacific (Mumbai)' },
        { value: 'ap-south-2', label: 'Asia Pacific (Hyderabad)' },
        { value: 'ap-east-1', label: 'Asia Pacific (Hong Kong)' },
        // South America
        { value: 'sa-east-1', label: 'South America (São Paulo)' },
        // Africa
        { value: 'af-south-1', label: 'Africa (Cape Town)' },
        // Middle East
        { value: 'me-south-1', label: 'Middle East (Bahrain)' },
        { value: 'me-central-1', label: 'Middle East (UAE)' },
        // Israel
        { value: 'il-central-1', label: 'Israel (Tel Aviv)' }
      ];
    case 'azure':
      return [
        { value: '', label: 'Select a location' },
        // Americas
        { value: 'eastus', label: 'East US' },
        { value: 'eastus2', label: 'East US 2' },
        { value: 'southcentralus', label: 'South Central US' },
        { value: 'westus2', label: 'West US 2' },
        { value: 'westus3', label: 'West US 3' },
        { value: 'australiaeast', label: 'Australia East' },
        { value: 'southeastasia', label: 'Southeast Asia' },
        { value: 'northeurope', label: 'North Europe' },
        { value: 'swedencentral', label: 'Sweden Central' },
        { value: 'uksouth', label: 'UK South' },
        { value: 'westeurope', label: 'West Europe' },
        { value: 'centralus', label: 'Central US' },
        { value: 'southafricanorth', label: 'South Africa North' },
        { value: 'centralindia', label: 'Central India' },
        { value: 'eastasia', label: 'East Asia' },
        { value: 'japaneast', label: 'Japan East' },
        { value: 'koreacentral', label: 'Korea Central' },
        { value: 'canadacentral', label: 'Canada Central' },
        { value: 'francecentral', label: 'France Central' },
        { value: 'germanywestcentral', label: 'Germany West Central' },
        { value: 'norwayeast', label: 'Norway East' },
        { value: 'switzerlandnorth', label: 'Switzerland North' },
        { value: 'uaenorth', label: 'UAE North' },
        { value: 'brazilsouth', label: 'Brazil South' },
        // Additional regions
        { value: 'westus', label: 'West US' },
        { value: 'northcentralus', label: 'North Central US' },
        { value: 'westcentralus', label: 'West Central US' },
        { value: 'australiacentral', label: 'Australia Central' },
        { value: 'australiasoutheast', label: 'Australia Southeast' },
        { value: 'japanwest', label: 'Japan West' },
        { value: 'koreasouth', label: 'Korea South' },
        { value: 'southindia', label: 'South India' },
        { value: 'westindia', label: 'West India' },
        { value: 'canadaeast', label: 'Canada East' },
        { value: 'ukwest', label: 'UK West' },
        { value: 'francesouth', label: 'France South' },
        { value: 'southafricawest', label: 'South Africa West' },
        { value: 'norwaywest', label: 'Norway West' },
        { value: 'switzerlandwest', label: 'Switzerland West' },
        { value: 'germanycentral', label: 'Germany Central' },
        { value: 'germanynorth', label: 'Germany North' },
        { value: 'germanynortheast', label: 'Germany Northeast' },
        { value: 'germanywestcentral', label: 'Germany West Central' }
      ];
    case 'gcp':
      return [
        { value: '', label: 'Select a region' },
        // Americas
        { value: 'us-central1', label: 'Iowa (us-central1)' },
        { value: 'us-east1', label: 'South Carolina (us-east1)' },
        { value: 'us-east4', label: 'Northern Virginia (us-east4)' },
        { value: 'us-east5', label: 'Columbus (us-east5)' },
        { value: 'us-south1', label: 'Dallas (us-south1)' },
        { value: 'us-west1', label: 'Oregon (us-west1)' },
        { value: 'us-west2', label: 'Los Angeles (us-west2)' },
        { value: 'us-west3', label: 'Salt Lake City (us-west3)' },
        { value: 'us-west4', label: 'Las Vegas (us-west4)' },
        {
          value: 'northamerica-northeast1',
          label: 'Montréal (northamerica-northeast1)'
        },
        {
          value: 'northamerica-northeast2',
          label: 'Toronto (northamerica-northeast2)'
        },
        {
          value: 'southamerica-east1',
          label: 'São Paulo (southamerica-east1)'
        },
        { value: 'southamerica-west1', label: 'Santiago (southamerica-west1)' },
        // Europe
        { value: 'europe-central2', label: 'Warsaw (europe-central2)' },
        { value: 'europe-north1', label: 'Finland (europe-north1)' },
        { value: 'europe-southwest1', label: 'Madrid (europe-southwest1)' },
        { value: 'europe-west1', label: 'Belgium (europe-west1)' },
        { value: 'europe-west2', label: 'London (europe-west2)' },
        { value: 'europe-west3', label: 'Frankfurt (europe-west3)' },
        { value: 'europe-west4', label: 'Netherlands (europe-west4)' },
        { value: 'europe-west6', label: 'Zurich (europe-west6)' },
        { value: 'europe-west8', label: 'Milan (europe-west8)' },
        { value: 'europe-west9', label: 'Paris (europe-west9)' },
        { value: 'europe-west10', label: 'Berlin (europe-west10)' },
        { value: 'europe-west12', label: 'Turin (europe-west12)' },
        // Asia
        { value: 'asia-east1', label: 'Taiwan (asia-east1)' },
        { value: 'asia-east2', label: 'Hong Kong (asia-east2)' },
        { value: 'asia-northeast1', label: 'Tokyo (asia-northeast1)' },
        { value: 'asia-northeast2', label: 'Osaka (asia-northeast2)' },
        { value: 'asia-northeast3', label: 'Seoul (asia-northeast3)' },
        { value: 'asia-south1', label: 'Mumbai (asia-south1)' },
        { value: 'asia-south2', label: 'Delhi (asia-south2)' },
        { value: 'asia-southeast1', label: 'Singapore (asia-southeast1)' },
        { value: 'asia-southeast2', label: 'Jakarta (asia-southeast2)' },
        // Australia
        {
          value: 'australia-southeast1',
          label: 'Sydney (australia-southeast1)'
        },
        {
          value: 'australia-southeast2',
          label: 'Melbourne (australia-southeast2)'
        },
        // Middle East
        { value: 'me-central1', label: 'Doha (me-central1)' },
        { value: 'me-central2', label: 'Dammam (me-central2)' },
        { value: 'me-west1', label: 'Tel Aviv (me-west1)' },
        // Africa
        { value: 'africa-south1', label: 'Johannesburg (africa-south1)' }
      ];
    default:
      return [];
  }
}

/**
 * Gets the provider icon path based on the template name
 */
export function getProviderIconPath(
  templateName: string,
  isDarkMode: boolean = false
): string {
  const { provider } = getProviderInfoFromTemplate(templateName);

  switch (provider) {
    case 'aws':
      return isDarkMode && provider === 'aws'
        ? '/icons/aws-dark.png'
        : '/icons/aws.svg';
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
