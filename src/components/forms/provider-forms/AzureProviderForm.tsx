import { getInstanceOptions, getRegionOptions } from '@/lib/provider-utils';

interface AzureProviderFormProps {
  formData: any;
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  isHostedControlPlane?: boolean;
}

export default function AzureProviderForm({
  formData,
  handleInputChange,
  isHostedControlPlane = false
}: AzureProviderFormProps) {
  const locationOptions = getRegionOptions('azure');
  const vmSizeOptions = getInstanceOptions('azure');

  return (
    <>
      {/* Azure Location */}
      <div>
        <label
          htmlFor="config.location"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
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
          {locationOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Azure Subscription ID */}
      <div>
        <label
          htmlFor="config.subscriptionID"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Subscription ID*
        </label>
        <input
          type="text"
          id="config.subscriptionID"
          name="config.subscriptionID"
          value={formData.config.subscriptionID || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
          placeholder="Enter Azure subscription ID"
        />
        <p className="mt-1 text-xs text-gray-500">
          The Azure subscription ID where resources will be created
        </p>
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
        <label
          htmlFor="config.publicIP"
          className="ml-2 block text-sm text-gray-700"
        >
          Assign Public IP
        </label>
      </div>

      {/* VM Sizes - Only for non-hosted CP templates */}
      {!isHostedControlPlane && (
        <>
          <div>
            <label
              htmlFor="config.controlPlane.vmSize"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Control Plane VM Size
            </label>
            <select
              id="config.controlPlane.vmSize"
              name="config.controlPlane.vmSize"
              value={formData.config?.controlPlane?.vmSize || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {vmSizeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="config.worker.vmSize"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Worker VM Size
            </label>
            <select
              id="config.worker.vmSize"
              name="config.worker.vmSize"
              value={formData.config?.worker?.vmSize || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {vmSizeOptions.map((option) => (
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
        <>
          <div>
            <label
              htmlFor="config.vmSize"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Worker VM Size
            </label>
            <select
              id="config.vmSize"
              name="config.vmSize"
              value={formData.config?.vmSize || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {vmSizeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Resource Group for Hosted Control Plane */}
          <div>
            <label
              htmlFor="config.resourceGroup"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Resource Group
            </label>
            <input
              type="text"
              id="config.resourceGroup"
              name="config.resourceGroup"
              value={formData.config.resourceGroup || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter Azure resource group name (optional)"
            />
            <p className="mt-1 text-xs text-gray-500">
              The Azure resource group where resources will be created (optional
              - will use default if not specified)
            </p>
          </div>

          {/* Network Configuration for Hosted Control Plane */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="config.network.vnetName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Virtual Network Name
              </label>
              <input
                type="text"
                id="config.network.vnetName"
                name="config.network.vnetName"
                value={formData.config?.network?.vnetName || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter VNet name (optional)"
              />
            </div>

            <div>
              <label
                htmlFor="config.network.nodeSubnetName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Node Subnet Name
              </label>
              <input
                type="text"
                id="config.network.nodeSubnetName"
                name="config.network.nodeSubnetName"
                value={formData.config?.network?.nodeSubnetName || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter subnet name (optional)"
              />
            </div>

            <div>
              <label
                htmlFor="config.network.securityGroupName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Security Group Name
              </label>
              <input
                type="text"
                id="config.network.securityGroupName"
                name="config.network.securityGroupName"
                value={formData.config?.network?.securityGroupName || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter security group name (optional)"
              />
            </div>

            <div>
              <label
                htmlFor="config.network.routeTableName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Route Table Name
              </label>
              <input
                type="text"
                id="config.network.routeTableName"
                name="config.network.routeTableName"
                value={formData.config?.network?.routeTableName || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter route table name (optional)"
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}
