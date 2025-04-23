import { getProviderInfoFromTemplate, isHostedControlPlaneTemplate } from '@/lib/provider-utils';
import AwsProviderForm from './AwsProviderForm';
import AzureProviderForm from './AzureProviderForm';
import GcpProviderForm from './GcpProviderForm';
import VSphereProviderForm from './VSphereProviderForm';
import OpenStackProviderForm from './OpenStackProviderForm';

interface ProviderFormSelectorProps {
  formData: any;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  templateName: string;
}

export default function ProviderFormSelector({ formData, handleInputChange, templateName }: ProviderFormSelectorProps) {
  // Get provider info from template name
  const { provider } = getProviderInfoFromTemplate(templateName);
  const isHostedControlPlane = isHostedControlPlaneTemplate(templateName);

  // Skip provider form for unknown template types
  if (provider === 'unknown') {
    return null;
  }

  // Render the appropriate provider form
  return (
    <div className="space-y-4">
      {provider === 'aws' && (
        <AwsProviderForm 
          formData={formData} 
          handleInputChange={handleInputChange} 
          isHostedControlPlane={isHostedControlPlane}
        />
      )}
      
      {provider === 'azure' && (
        <AzureProviderForm 
          formData={formData} 
          handleInputChange={handleInputChange} 
          isHostedControlPlane={isHostedControlPlane}
        />
      )}
      
      {provider === 'gcp' && (
        <GcpProviderForm 
          formData={formData} 
          handleInputChange={handleInputChange} 
          isHostedControlPlane={isHostedControlPlane}
        />
      )}
      
      {provider === 'vsphere' && (
        <VSphereProviderForm 
          formData={formData} 
          handleInputChange={handleInputChange} 
          isHostedControlPlane={isHostedControlPlane}
        />
      )}
      
      {provider === 'openstack' && (
        <OpenStackProviderForm 
          formData={formData} 
          handleInputChange={handleInputChange} 
          isHostedControlPlane={isHostedControlPlane}
        />
      )}
    </div>
  );
} 