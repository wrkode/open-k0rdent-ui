import { getInstanceOptions } from '@/lib/provider-utils';

interface OpenStackProviderFormProps {
  formData: any;
  handleInputChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => void;
  isHostedControlPlane?: boolean;
}

export default function OpenStackProviderForm({
  formData,
  handleInputChange,
  isHostedControlPlane = false
}: OpenStackProviderFormProps) {
  const flavorOptions = getInstanceOptions('openstack');

  return (
    <>
      {/* OpenStack region */}
      <div>
        <label
          htmlFor="config.identityRef.region"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Region*
        </label>
        <input
          type="text"
          id="config.identityRef.region"
          name="config.identityRef.region"
          value={formData.config?.identityRef?.region || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
          placeholder="RegionOne"
        />
      </div>

      {/* External Network */}
      <div>
        <label
          htmlFor="config.externalNetwork.filter.name"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          External Network*
        </label>
        <input
          type="text"
          id="config.externalNetwork.filter.name"
          name="config.externalNetwork.filter.name"
          value={formData.config?.externalNetwork?.filter?.name || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
          placeholder="public"
        />
      </div>

      {/* Load Balancer for API Server */}
      <div className="flex items-center mt-2">
        <input
          type="checkbox"
          id="config.apiServerLoadBalancer.enabled"
          name="config.apiServerLoadBalancer.enabled"
          checked={formData.config?.apiServerLoadBalancer?.enabled !== false} // Default to true
          onChange={handleInputChange}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label
          htmlFor="config.apiServerLoadBalancer.enabled"
          className="ml-2 block text-sm text-gray-700"
        >
          Use Load Balancer for API Server
        </label>
      </div>

      {/* Instance Flavors - Control Plane (only for non-hosted CP) */}
      {!isHostedControlPlane && (
        <div>
          <label
            htmlFor="config.controlPlane.flavor"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Control Plane Flavor*
          </label>
          <select
            id="config.controlPlane.flavor"
            name="config.controlPlane.flavor"
            value={formData.config?.controlPlane?.flavor || ''}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
          >
            {flavorOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Instance Flavors - Worker */}
      <div>
        <label
          htmlFor={
            isHostedControlPlane ? 'config.flavor' : 'config.worker.flavor'
          }
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Worker Flavor*
        </label>
        <select
          id={isHostedControlPlane ? 'config.flavor' : 'config.worker.flavor'}
          name={isHostedControlPlane ? 'config.flavor' : 'config.worker.flavor'}
          value={
            isHostedControlPlane
              ? formData.config?.flavor || ''
              : formData.config?.worker?.flavor || ''
          }
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
        >
          {flavorOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Image Filters - Control Plane (only for non-hosted CP) */}
      {!isHostedControlPlane && (
        <div>
          <label
            htmlFor="config.controlPlane.image.filter.name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Control Plane Image Name*
          </label>
          <input
            type="text"
            id="config.controlPlane.image.filter.name"
            name="config.controlPlane.image.filter.name"
            value={formData.config?.controlPlane?.image?.filter?.name || ''}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
            placeholder="ubuntu-20.04"
          />
        </div>
      )}

      {/* Image Filters - Worker */}
      <div>
        <label
          htmlFor={
            isHostedControlPlane
              ? 'config.image.filter.name'
              : 'config.worker.image.filter.name'
          }
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Worker Image Name*
        </label>
        <input
          type="text"
          id={
            isHostedControlPlane
              ? 'config.image.filter.name'
              : 'config.worker.image.filter.name'
          }
          name={
            isHostedControlPlane
              ? 'config.image.filter.name'
              : 'config.worker.image.filter.name'
          }
          value={
            isHostedControlPlane
              ? formData.config?.image?.filter?.name || ''
              : formData.config?.worker?.image?.filter?.name || ''
          }
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
          placeholder="ubuntu-20.04"
        />
      </div>

      {/* SSH Public Key */}
      <div>
        <label
          htmlFor={
            isHostedControlPlane
              ? 'config.sshPublicKey'
              : 'config.controlPlane.sshPublicKey'
          }
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          SSH Public Key
        </label>
        <textarea
          id={
            isHostedControlPlane
              ? 'config.sshPublicKey'
              : 'config.controlPlane.sshPublicKey'
          }
          name={
            isHostedControlPlane
              ? 'config.sshPublicKey'
              : 'config.controlPlane.sshPublicKey'
          }
          value={
            isHostedControlPlane
              ? formData.config?.sshPublicKey || ''
              : formData.config?.controlPlane?.sshPublicKey || ''
          }
          onChange={handleInputChange}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 font-mono text-xs"
          placeholder="ssh-rsa AAAA..."
        />
        <p className="mt-1 text-xs text-gray-500">
          SSH public key for instance access
        </p>
      </div>
    </>
  );
}
