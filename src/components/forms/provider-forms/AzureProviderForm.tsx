import { getInstanceOptions, getRegionOptions } from '@/lib/provider-utils';

interface AzureProviderFormProps {
  formData: any;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  isHostedControlPlane?: boolean;
}

export default function AzureProviderForm({ formData, handleInputChange, isHostedControlPlane = false }: AzureProviderFormProps) {
  const locationOptions = getRegionOptions('azure');
  const vmSizeOptions = getInstanceOptions('azure');

  return (
    <>
      {/* Azure Location */}
      <div>
        <label htmlFor="config.location" className="block text-sm font-medium text-gray-700 mb-1">
          Azure Location*
        </label>
        <select
          id="config.location"
          name="config.location"
          value={formData.config.location || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
        >
          {locationOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Public IP checkbox */}
      <div className="flex items-center mt-2">
        <input
          type="checkbox"
          id="config.publicIP"
          name="config.publicIP"
          checked={formData.config.publicIP || false}
          onChange={handleInputChange}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="config.publicIP" className="ml-2 block text-sm text-gray-700">
          Assign Public IP
        </label>
      </div>

      {/* VM Sizes - Only for non-hosted CP templates */}
      {!isHostedControlPlane && (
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
              {vmSizeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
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
              {vmSizeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {/* For hosted control plane, we need the VM size at the root level */}
      {isHostedControlPlane && (
        <div>
          <label htmlFor="config.vmSize" className="block text-sm font-medium text-gray-700 mb-1">
            Worker VM Size
          </label>
          <select
            id="config.vmSize"
            name="config.vmSize"
            value={formData.config?.vmSize || ''}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            {vmSizeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
} 