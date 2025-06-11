interface VSphereProviderFormProps {
  formData: any;
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  isHostedControlPlane?: boolean;
}

export default function VSphereProviderForm({
  formData,
  handleInputChange,
  isHostedControlPlane = false
}: VSphereProviderFormProps) {
  return (
    <>
      {/* vSphere Server */}
      <div>
        <label
          htmlFor="config.vsphere.server"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          vSphere Server*
        </label>
        <input
          type="text"
          id="config.vsphere.server"
          name="config.vsphere.server"
          value={formData.config?.vsphere?.server || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
          placeholder="vcenter.example.com"
        />
      </div>

      {/* vSphere Datacenter */}
      <div>
        <label
          htmlFor="config.vsphere.datacenter"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Datacenter*
        </label>
        <input
          type="text"
          id="config.vsphere.datacenter"
          name="config.vsphere.datacenter"
          value={formData.config?.vsphere?.datacenter || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
          placeholder="dc-01"
        />
      </div>

      {/* vSphere Datastore */}
      <div>
        <label
          htmlFor="config.vsphere.datastore"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Datastore*
        </label>
        <input
          type="text"
          id="config.vsphere.datastore"
          name="config.vsphere.datastore"
          value={formData.config?.vsphere?.datastore || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
          placeholder="datastore-01"
        />
      </div>

      {/* vSphere Resource Pool */}
      <div>
        <label
          htmlFor="config.vsphere.resourcePool"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Resource Pool
        </label>
        <input
          type="text"
          id="config.vsphere.resourcePool"
          name="config.vsphere.resourcePool"
          value={formData.config?.vsphere?.resourcePool || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="pool-01"
        />
        <p className="mt-1 text-xs text-gray-500">
          Optional. If not specified, the default resource pool is used.
        </p>
      </div>

      {/* vSphere Folder */}
      <div>
        <label
          htmlFor="config.vsphere.folder"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Folder
        </label>
        <input
          type="text"
          id="config.vsphere.folder"
          name="config.vsphere.folder"
          value={formData.config?.vsphere?.folder || ''}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="folder-01"
        />
        <p className="mt-1 text-xs text-gray-500">
          Optional. If not specified, the cluster will be created in the root VM
          folder.
        </p>
      </div>

      {/* Control Plane Network (only for non-hosted CP) */}
      {!isHostedControlPlane && (
        <div>
          <label
            htmlFor="config.controlPlane.network"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Control Plane Network*
          </label>
          <input
            type="text"
            id="config.controlPlane.network"
            name="config.controlPlane.network"
            value={formData.config?.controlPlane?.network || ''}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
            placeholder="VM Network"
          />
        </div>
      )}

      {/* Worker Network (always shown) */}
      <div>
        <label
          htmlFor={
            isHostedControlPlane ? 'config.network' : 'config.worker.network'
          }
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {isHostedControlPlane ? 'Worker Network*' : 'Worker Network*'}
        </label>
        <input
          type="text"
          id={isHostedControlPlane ? 'config.network' : 'config.worker.network'}
          name={
            isHostedControlPlane ? 'config.network' : 'config.worker.network'
          }
          value={
            isHostedControlPlane
              ? formData.config?.network || ''
              : formData.config?.worker?.network || ''
          }
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          required
          placeholder="VM Network"
        />
      </div>

      {/* Control Plane VM Resources (only for non-hosted CP) */}
      {!isHostedControlPlane && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="config.controlPlane.cpus"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Control Plane CPUs
              </label>
              <input
                type="number"
                id="config.controlPlane.cpus"
                name="config.controlPlane.cpus"
                value={formData.config?.controlPlane?.cpus || 2}
                onChange={handleInputChange}
                min={1}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label
                htmlFor="config.controlPlane.memory"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Control Plane Memory (MB)
              </label>
              <input
                type="number"
                id="config.controlPlane.memory"
                name="config.controlPlane.memory"
                value={formData.config?.controlPlane?.memory || 4096}
                onChange={handleInputChange}
                min={1024}
                step={1024}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </>
      )}

      {/* Worker VM Resources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={
              isHostedControlPlane ? 'config.cpus' : 'config.worker.cpus'
            }
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Worker CPUs
          </label>
          <input
            type="number"
            id={isHostedControlPlane ? 'config.cpus' : 'config.worker.cpus'}
            name={isHostedControlPlane ? 'config.cpus' : 'config.worker.cpus'}
            value={
              isHostedControlPlane
                ? formData.config?.cpus || 2
                : formData.config?.worker?.cpus || 2
            }
            onChange={handleInputChange}
            min={1}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label
            htmlFor={
              isHostedControlPlane ? 'config.memory' : 'config.worker.memory'
            }
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Worker Memory (MB)
          </label>
          <input
            type="number"
            id={isHostedControlPlane ? 'config.memory' : 'config.worker.memory'}
            name={
              isHostedControlPlane ? 'config.memory' : 'config.worker.memory'
            }
            value={
              isHostedControlPlane
                ? formData.config?.memory || 4096
                : formData.config?.worker?.memory || 4096
            }
            onChange={handleInputChange}
            min={1024}
            step={1024}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
    </>
  );
}
