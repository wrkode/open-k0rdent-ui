import { getInstanceOptions, getRegionOptions } from '@/lib/provider-utils';

interface AwsProviderFormProps {
  formData: any;
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  isHostedControlPlane?: boolean;
}

export default function AwsProviderForm({
  formData,
  handleInputChange,
  isHostedControlPlane = false
}: AwsProviderFormProps) {
  const regionOptions = getRegionOptions('aws');
  const instanceOptions = getInstanceOptions('aws');

  return (
    <>
      {/* AWS Region */}
      <div>
        <label
          htmlFor="config.region"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          AWS Region*
        </label>
        <select
          id="config.region"
          name="config.region"
          value={formData.config.region || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
        >
          {regionOptions.map((option) => (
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
        <label
          htmlFor="config.publicIP"
          className="ml-2 block text-sm text-gray-700"
        >
          Assign Public IP
        </label>
      </div>

      {/* Instance Types - Only show for non-hosted CP templates */}
      {!isHostedControlPlane && (
        <>
          <div>
            <label
              htmlFor="config.controlPlane.instanceType"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Control Plane Instance Type
            </label>
            <select
              id="config.controlPlane.instanceType"
              name="config.controlPlane.instanceType"
              value={formData.config?.controlPlane?.instanceType || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {instanceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="config.worker.instanceType"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Worker Instance Type
            </label>
            <select
              id="config.worker.instanceType"
              name="config.worker.instanceType"
              value={formData.config?.worker?.instanceType || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {instanceOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {/* For hosted control plane, we need the instance type on the root level */}
      {isHostedControlPlane && (
        <div>
          <label
            htmlFor="config.instanceType"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Worker Instance Type
          </label>
          <select
            id="config.instanceType"
            name="config.instanceType"
            value={formData.config?.instanceType || ''}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            {instanceOptions.map((option) => (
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
