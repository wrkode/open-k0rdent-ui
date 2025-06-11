import axios from 'axios';
import fs from 'fs';
import https from 'https';
import yaml from 'js-yaml';
import os from 'os';
import path from 'path';

// k0rdent CRD group, version, and plural definitions
export const K0RDENT_GROUP = 'k0rdent.mirantis.com';
export const K0RDENT_VERSIONS = ['v1beta1', 'v1alpha1']; // Ordered by preference - try newest first
export const K0RDENT_VERSION = K0RDENT_VERSIONS[0]; // Default to newest version
export const K0RDENT_PLURAL = 'managements';

// Store detected version from API
let detectedApiVersion: string | null = null;

// Function to detect and set available CRD version
export async function detectK0rdentApiVersion(token?: string): Promise<string> {
  // If we've already detected the version, return it
  if (detectedApiVersion) {
    return detectedApiVersion;
  }

  // Try all versions in order of preference
  for (const version of K0RDENT_VERSIONS) {
    try {
      const url = `/apis/${K0RDENT_GROUP}/${version}`;
      await k8sRequest('get', url, undefined, token);
      console.log(`Detected k0rdent API version: ${version}`);
      detectedApiVersion = version;
      return version;
    } catch (error) {
      console.log(`API version ${version} not found, trying next...`);
    }
  }

  // If no version is found, fallback to the default
  console.warn(
    `Could not detect k0rdent API version, falling back to ${K0RDENT_VERSION}`
  );
  return K0RDENT_VERSION;
}

// Helper function to get the current API version
export function getK0rdentApiVersion(): string {
  return detectedApiVersion || K0RDENT_VERSION;
}

// ClusterDeployment resource definitions
export const CLUSTER_DEPLOYMENT_PLURAL = 'clusterdeployments';
export const CLUSTER_TEMPLATE_PLURAL = 'clustertemplates';
export const PROVIDER_TEMPLATE_PLURAL = 'providertemplates';
export const CREDENTIAL_PLURAL = 'credentials';
export const SERVICE_TEMPLATE_PLURAL = 'servicetemplates';
export const MULTI_CLUSTER_SERVICE_PLURAL = 'multiclusterservices';

// Type definitions for k0rdent resources
export interface K0rdentResource {
  apiVersion: string;
  kind: string;
  metadata: {
    name: string;
    namespace: string;
    creationTimestamp: string;
    [key: string]: any;
  };
  spec: {
    [key: string]: any;
  };
  status?: {
    [key: string]: any;
  };
}

// List of all k0rdent resources response
export interface K0rdentListResponse {
  apiVersion: string;
  items: K0rdentResource[];
  kind: string;
  metadata: {
    resourceVersion: string;
    selfLink?: string;
    continue?: string;
  };
}

// ClusterDeployment specific interface
export interface ClusterDeployment extends K0rdentResource {
  spec: {
    template: string;
    credential: string;
    propagateCredentials?: boolean;
    config: {
      clusterIdentity?: {
        name: string;
        namespace: string;
      };
      clusterLabels?: Record<string, string>;
      controlPlane?: {
        instanceType: string;
      };
      controlPlaneNumber: number;
      publicIP: boolean;
      region: string;
      worker?: {
        instanceType: string;
      };
      workersNumber: number;
    };
    serviceSpec?: {
      services?: Array<{
        name: string;
        namespace: string;
        template: string;
        values?: string;
      }>;
      priority: number;
      syncMode?: string;
      stopOnConflict?: boolean;
    };
  };
  status?: {
    conditions?: Array<{
      type: string;
      status: string;
      lastTransitionTime: string;
      reason?: string;
      message?: string;
    }>;
    observedGeneration?: number;
    k8sVersion?: string;
    availableUpgrades?: string[];
    services?: Array<{
      clusterName: string;
      clusterNamespace?: string;
      conditions?: Array<{
        type: string;
        status: string;
        lastTransitionTime: string;
        reason?: string;
        message?: string;
      }>;
    }>;
  };
}

// Credential specific interface
export interface Credential extends K0rdentResource {
  spec: {
    provider?: string;
    [key: string]: any;
  };
  status?: {
    ready?: boolean;
    description?: string;
    conditions?: Array<{
      type: string;
      status: string;
      lastTransitionTime: string;
      reason?: string;
      message?: string;
    }>;
  };
}

// ClusterTemplate specific interface
export interface ClusterTemplate extends K0rdentResource {
  spec: {
    helm?: {
      chartSpec?: {
        chart: string;
        interval: string;
        reconcileStrategy: string;
        sourceRef: {
          kind: string;
          name: string;
        };
        version: string;
      };
    };
  };
  status?: {
    chartRef?: {
      kind: string;
      name: string;
      namespace: string;
    };
    chartVersion?: string;
    config?: any;
    description?: string;
    observedGeneration?: number;
    providerContracts?: Record<string, string>;
    providers?: string[];
    valid?: boolean;
    validationError?: string;
    availableUpgrades?: string[];
  };
}

// Kubeconfig type definition
interface KubeConfig {
  apiVersion: string;
  clusters: {
    name: string;
    cluster: {
      server: string;
      'certificate-authority-data'?: string;
      'certificate-authority'?: string;
    };
  }[];
  contexts: {
    name: string;
    context: {
      cluster: string;
      user: string;
      namespace?: string;
    };
  }[];
  'current-context': string;
  users: {
    name: string;
    user: {
      'client-certificate-data'?: string;
      'client-key-data'?: string;
      'client-certificate'?: string;
      'client-key'?: string;
      token?: string;
      username?: string;
      password?: string;
    };
  }[];
}

// Helper function to load kubeconfig
const loadKubeConfig = (): KubeConfig | null => {
  try {
    // Try to get custom kubeconfig path from env var or use default
    const kubeConfigPath =
      process.env.KUBECONFIG || path.join(os.homedir(), '.kube', 'config');

    // Check if we're in a browser environment
    if (typeof window !== 'undefined') {
      console.warn('Cannot load kubeconfig in browser environment');
      return null;
    }

    if (!fs.existsSync(kubeConfigPath)) {
      console.warn(`Kubeconfig file not found at ${kubeConfigPath}`);
      return null;
    }

    const kubeConfigString = fs.readFileSync(kubeConfigPath, 'utf8');
    const kubeConfig = yaml.load(kubeConfigString) as KubeConfig;
    return kubeConfig;
  } catch (error) {
    console.error('Error loading kubeconfig:', error);
    return null;
  }
};

// Function to get the Kubernetes API URL and auth configuration
function getK8sApiConfig(token?: string) {
  // Check if running inside a Kubernetes cluster
  const isInCluster =
    process.env.KUBERNETES_SERVICE_HOST && process.env.KUBERNETES_SERVICE_PORT;

  // For in-cluster operation (running in a Kubernetes pod)
  if (isInCluster && typeof window === 'undefined') {
    try {
      const host = process.env.KUBERNETES_SERVICE_HOST;
      const port = process.env.KUBERNETES_SERVICE_PORT;
      const baseURL = `https://${host}:${port}`;

      // If token is provided, use it (user's token)
      if (token) {
        console.log('Using provided bearer token for authentication');
        return {
          baseURL,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          httpsAgent: new https.Agent({
            // Read the CA cert for TLS verification
            ca: fs.existsSync(
              '/var/run/secrets/kubernetes.io/serviceaccount/ca.crt'
            )
              ? fs.readFileSync(
                  '/var/run/secrets/kubernetes.io/serviceaccount/ca.crt'
                )
              : undefined,
            rejectUnauthorized: true
          })
        };
      }

      // Otherwise fall back to service account token
      const tokenPath = '/var/run/secrets/kubernetes.io/serviceaccount/token';
      const caPath = '/var/run/secrets/kubernetes.io/serviceaccount/ca.crt';

      if (fs.existsSync(tokenPath) && fs.existsSync(caPath)) {
        const serviceAccountToken = fs.readFileSync(tokenPath, 'utf8');
        const ca = fs.readFileSync(caPath);

        console.log('Using in-cluster service account authentication');
        return {
          baseURL,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${serviceAccountToken}`
          },
          httpsAgent: new https.Agent({
            ca,
            rejectUnauthorized: true
          })
        };
      }
    } catch (error) {
      console.error('Error setting up in-cluster authentication:', error);
    }
  }

  // For development, we'll use kubectl proxy by default
  // But if a token is provided, we'll try a direct K8s API connection
  if (token && process.env.K8S_API_URL) {
    console.log('Using direct API access with bearer token');
    return {
      baseURL: process.env.K8S_API_URL,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    };
  }

  console.log('Using kubectl proxy in development mode');
  return {
    baseURL: 'http://localhost:8001',
    headers: {
      'Content-Type': 'application/json'
      // No auth header for proxy as it handles auth itself
    }
  };
}

// Make the API request with proper authentication
async function k8sRequest(
  method: string,
  url: string,
  data?: any,
  token?: string
) {
  try {
    // Get client-side token if we're in a browser environment
    let clientToken = token;
    if (typeof window !== 'undefined' && !clientToken) {
      clientToken = localStorage.getItem('k0rdent-token') || undefined;
    }

    const config = getK8sApiConfig(clientToken);
    const fullUrl = `${config.baseURL}${url}`;
    console.log(`Making ${method.toUpperCase()} request to: ${fullUrl}`);

    if (data) {
      console.log('Request body:', JSON.stringify(data, null, 2));
    }

    // Use a different axios configuration approach to avoid spread operator issues
    const axiosConfig: any = {
      method,
      url: fullUrl,
      headers: config.headers,
      data: data
    };

    if ('httpsAgent' in config) {
      axiosConfig.httpsAgent = config.httpsAgent;
    }

    const response = await axios(axiosConfig);
    return response.data;
  } catch (error: any) {
    console.error(`Error in ${method} ${url}:`, error);

    // Add more debugging information from the error response
    if (error.response) {
      console.error(`Response status: ${error.response.status}`);
      console.error(`Response data:`, error.response.data);

      // If there's a more specific error message in the response data, enhance the error
      if (error.response.data && typeof error.response.data === 'object') {
        if (error.response.data.message) {
          error.message = `${error.message}: ${error.response.data.message}`;
        } else if (error.response.data.error) {
          error.message = `${error.message}: ${error.response.data.error}`;
        }
      }
    }

    throw error;
  }
}

// Export the request functions
export async function listK0rdentResources(
  namespace: string = 'default',
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${K0RDENT_PLURAL}`;
  return k8sRequest('get', url, undefined, token);
}

export async function listClusterDeployments(
  namespace: string = 'default',
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_DEPLOYMENT_PLURAL}`;
  return k8sRequest('get', url, undefined, token);
}

export async function listClusterTemplates(
  namespace: string = 'default',
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_TEMPLATE_PLURAL}`;
  return k8sRequest('get', url, undefined, token);
}

export async function listCredentials(
  namespace: string = 'default',
  token?: string
): Promise<K0rdentListResponse> {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CREDENTIAL_PLURAL}`;
  return k8sRequest('get', url, undefined, token);
}

export async function createK0rdentResource(
  namespace: string = 'default',
  resource: any,
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);
  const kind = resource.kind.toLowerCase() + 's';
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${kind}`;
  return k8sRequest('post', url, resource, token);
}

/**
 * Create a new cluster deployment
 */
export async function createClusterDeployment(
  namespace: string = 'default',
  deployment: any,
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);

  // Ensure the resource has the correct apiVersion and kind
  if (!deployment.apiVersion) {
    deployment.apiVersion = `${K0RDENT_GROUP}/${apiVersion}`;
  }
  if (!deployment.kind) {
    deployment.kind = 'ClusterDeployment';
  }

  console.log(
    `Creating cluster deployment ${deployment.metadata.name} in namespace ${namespace}`
  );

  // Special handling for adopted clusters
  const isAdoptedCluster =
    deployment.spec?.template === 'adopted-cluster' ||
    deployment.spec?.kubeconfigRef != null ||
    deployment.spec?.template.includes('adopted-');

  // If this is an adopted cluster, we might need to create the template first
  if (isAdoptedCluster) {
    console.log(`Detected adopted cluster: ${deployment.metadata.name}`);

    // According to K0RDENT docs, all clusters (including adopted ones) need a credential
    if (!deployment.spec.credential) {
      console.warn(
        'Warning: No credential specified for adopted cluster - this may cause validation errors'
      );
    }

    // Ensure other required fields for adopted clusters
    if (
      !deployment.spec.config.publicIP &&
      deployment.spec.config.publicIP !== false
    ) {
      deployment.spec.config.publicIP = false;
    }
    if (!deployment.spec.config.region) {
      deployment.spec.config.region = 'external';
    }

    // Make sure provider is set - important for the ClusterIdentity validation
    if (!deployment.spec.config.provider) {
      // Default to external, but ideally this should match the credential's provider
      console.warn(
        'Warning: No provider specified for adopted cluster - defaulting to "external"'
      );
      deployment.spec.config.provider = 'external';
    }

    try {
      // Check if the adopted template exists
      await getClusterTemplate(deployment.spec.template, namespace);
      console.log(`Found existing template: ${deployment.spec.template}`);
    } catch (error: any) {
      console.log(
        `Template '${deployment.spec.template}' not found, will create it`
      );

      // Get the provider from the deployment config
      const provider = deployment.spec.config.provider || 'external';

      // Template doesn't exist, create a minimal template for adopted clusters
      const template = {
        apiVersion: `${K0RDENT_GROUP}/${apiVersion}`,
        kind: 'ClusterTemplate',
        metadata: {
          name: deployment.spec.template,
          namespace: namespace,
          labels: {
            'k0rdent.mirantis.com/type': 'adopted'
          }
        },
        spec: {
          // Minimal spec for adopted clusters
          description: 'Template for adopted external clusters',
          // According to K0RDENT docs, all clusters require credentials
          allowNoCredentials: false,
          helm: {
            chartSpec: {
              chart: 'adopted-cluster',
              interval: '5m',
              reconcileStrategy: 'SkipDependents',
              sourceRef: {
                kind: 'HelmRepository',
                name: 'k0rdent'
              },
              version: '0.1.0'
            }
          },
          config: {
            // Add minimal config required
            controlPlaneNumber: 1,
            workersNumber: 0,
            provider: provider, // Use the same provider as the deployment
            publicIP: false,
            region: 'external'
          }
        }
      };

      try {
        const createdTemplate = await createClusterTemplate(
          namespace,
          template,
          token
        );
        console.log(
          `Created adopted cluster template: ${deployment.spec.template}`,
          createdTemplate
        );
      } catch (templateError: any) {
        // If error is conflict, the template was created by another request
        if (templateError?.response?.status === 409) {
          console.log(
            `Template ${template.metadata.name} already exists (409 conflict)`
          );
        } else {
          console.error('Error creating adopted template:', templateError);
          throw new Error(
            `Failed to create adopted template: ${templateError.message}`
          );
        }
      }
    }
  }

  try {
    const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_DEPLOYMENT_PLURAL}`;
    console.log(`Sending POST request to ${url} with deployment:`, deployment);
    return await k8sRequest('post', url, deployment, token);
  } catch (error: any) {
    console.error(
      `Error creating cluster deployment ${deployment.metadata.name}:`,
      error
    );

    // If we get a 409 Conflict, it means the cluster already exists
    if (error?.response?.status === 409) {
      console.log(`Cluster ${deployment.metadata.name} already exists`);
      return await getClusterDeployment(
        deployment.metadata.name,
        namespace,
        token
      );
    }

    throw error;
  }
}

export async function createClusterTemplate(
  namespace: string = 'default',
  template: any,
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);

  // Ensure the resource has the correct apiVersion and kind
  if (!template.apiVersion) {
    template.apiVersion = `${K0RDENT_GROUP}/${apiVersion}`;
  }
  if (!template.kind) {
    template.kind = 'ClusterTemplate';
  }

  console.log(
    `Creating cluster template ${template.metadata.name} in namespace ${namespace}`,
    template
  );

  try {
    const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_TEMPLATE_PLURAL}`;
    return await k8sRequest('post', url, template, token);
  } catch (error: any) {
    console.error(
      `Error creating cluster template ${template.metadata.name}:`,
      error
    );

    // Check if template already exists - if so, return it instead of failing
    if (error?.response?.status === 409) {
      console.log(
        `Template ${template.metadata.name} already exists, fetching instead of creating`
      );
      return await getClusterTemplate(template.metadata.name, namespace, token);
    }

    throw error;
  }
}

export async function getK0rdentResource(
  name: string,
  namespace: string = 'default',
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${K0RDENT_PLURAL}/${name}`;
  return k8sRequest('get', url, undefined, token);
}

export async function getClusterDeployment(
  name: string,
  namespace: string = 'default',
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_DEPLOYMENT_PLURAL}/${name}`;
  return k8sRequest('get', url, undefined, token);
}

export async function deleteK0rdentResource(
  name: string,
  namespace: string = 'default',
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${K0RDENT_PLURAL}/${name}`;
  return k8sRequest('delete', url, undefined, token);
}

export async function deleteClusterDeployment(
  name: string,
  namespace: string = 'default',
  token?: string
) {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_DEPLOYMENT_PLURAL}/${name}`;
  return k8sRequest('delete', url, undefined, token);
}

export async function checkK0rdentCRDsExist(token?: string): Promise<boolean> {
  try {
    // This will also set the detected API version
    const apiVersion = await detectK0rdentApiVersion(token);
    return true;
  } catch (error) {
    console.error('Error checking k0rdent CRDs:', error);
    return false;
  }
}

export async function updateK0rdentResource(
  name: string,
  resource: K0rdentResource,
  namespace = 'default',
  token?: string
): Promise<K0rdentResource> {
  const apiVersion = await detectK0rdentApiVersion(token);
  const kind = resource.kind.toLowerCase() + 's';
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${kind}/${name}`;
  return k8sRequest('put', url, resource, token);
}

export async function updateClusterDeployment(
  name: string,
  resource: ClusterDeployment,
  namespace = 'default',
  token?: string
): Promise<ClusterDeployment> {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_DEPLOYMENT_PLURAL}/${name}`;
  return k8sRequest('put', url, resource, token);
}

export async function getClusterTemplate(
  name: string,
  namespace = 'default',
  token?: string
): Promise<ClusterTemplate> {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_TEMPLATE_PLURAL}/${name}`;
  return k8sRequest('get', url, undefined, token);
}

export async function deleteClusterTemplate(
  name: string,
  namespace = 'default',
  token?: string
): Promise<any> {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CLUSTER_TEMPLATE_PLURAL}/${name}`;
  return k8sRequest('DELETE', url, undefined, token);
}

export async function getCredential(
  name: string,
  namespace = 'default',
  token?: string
): Promise<K0rdentResource> {
  const apiVersion = await detectK0rdentApiVersion(token);
  const url = `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${CREDENTIAL_PLURAL}/${name}`;
  return k8sRequest('get', url, undefined, token);
}

// ServiceTemplate specific interface
export interface ServiceTemplate extends K0rdentResource {
  spec: {
    helm?: {
      chartSpec?: {
        chart: string;
        interval: string;
        reconcileStrategy: string;
        sourceRef: {
          kind: string;
          name: string;
        };
        version: string;
      };
    };
    k8sConstraint?: string;
    providers?: string[];
  };
  status?: {
    chartRef?: {
      kind: string;
      name: string;
      namespace: string;
    };
    chartVersion?: string;
    description?: string;
    observedGeneration?: number;
    providerContracts?: Record<string, string>;
    providers?: string[];
    valid?: boolean;
    validationError?: string;
  };
}

// MultiClusterService specific interface
export interface MultiClusterService extends K0rdentResource {
  spec: {
    clusterSelector: {
      matchLabels?: Record<string, string>;
      labelSelector?: {
        matchLabels?: Record<string, string>;
        matchExpressions?: Array<{
          key: string;
          operator: string;
          values?: string[];
        }>;
      };
    };
    serviceSpec: {
      services: Array<{
        name: string;
        namespace: string;
        template: string;
        values?: string;
      }>;
      priority: number;
      syncMode?: string;
      stopOnConflict?: boolean;
      continueOnError?: boolean; // Added for v1beta1 compatibility
      templateResourceRefs?: Array<{
        // Added for v1beta1 compatibility
        identifier: string;
        resource: {
          apiVersion: string;
          kind: string;
          name: string;
          namespace: string;
        };
      }>;
    };
  };
  status?: {
    conditions?: Array<{
      type: string;
      status: string;
      lastTransitionTime: string;
      reason?: string;
      message?: string;
    }>;
    observedGeneration?: number;
    services?: Array<{
      clusterName: string;
      clusterNamespace?: string;
      conditions?: Array<{
        type: string;
        status: string;
        lastTransitionTime: string;
        reason?: string;
        message?: string;
      }>;
    }>;
  };
}

// ServiceTemplate related functions
export async function listServiceTemplates(
  namespace: string = 'default',
  token?: string
): Promise<ServiceTemplate[]> {
  const apiVersion = await detectK0rdentApiVersion(token);
  const response = (await k8sRequest(
    'GET',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${SERVICE_TEMPLATE_PLURAL}`,
    undefined,
    token
  )) as K0rdentListResponse;
  return response.items as ServiceTemplate[];
}

export async function getServiceTemplate(
  name: string,
  namespace = 'default',
  token?: string
): Promise<ServiceTemplate> {
  const apiVersion = await detectK0rdentApiVersion(token);
  return k8sRequest(
    'GET',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${SERVICE_TEMPLATE_PLURAL}/${name}`,
    undefined,
    token
  ) as Promise<ServiceTemplate>;
}

export async function createServiceTemplate(
  namespace: string = 'default',
  template: any,
  token?: string
): Promise<ServiceTemplate> {
  const apiVersion = await detectK0rdentApiVersion(token);

  // Ensure we have the correct apiVersion and kind
  const serviceTemplate = {
    ...template,
    apiVersion: `${K0RDENT_GROUP}/${apiVersion}`,
    kind: 'ServiceTemplate'
  };

  return k8sRequest(
    'POST',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${SERVICE_TEMPLATE_PLURAL}`,
    serviceTemplate,
    token
  ) as Promise<ServiceTemplate>;
}

export async function deleteServiceTemplate(
  name: string,
  namespace = 'default',
  token?: string
): Promise<any> {
  const apiVersion = await detectK0rdentApiVersion(token);
  return k8sRequest(
    'DELETE',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/namespaces/${namespace}/${SERVICE_TEMPLATE_PLURAL}/${name}`,
    undefined,
    token
  );
}

// MultiClusterService related functions
export async function listMultiClusterServices(
  token?: string
): Promise<MultiClusterService[]> {
  const apiVersion = await detectK0rdentApiVersion(token);
  const response = (await k8sRequest(
    'GET',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/${MULTI_CLUSTER_SERVICE_PLURAL}`,
    undefined,
    token
  )) as K0rdentListResponse;
  return response.items as MultiClusterService[];
}

export async function getMultiClusterService(
  name: string,
  token?: string
): Promise<MultiClusterService> {
  const apiVersion = await detectK0rdentApiVersion(token);
  return k8sRequest(
    'GET',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/${MULTI_CLUSTER_SERVICE_PLURAL}/${name}`,
    undefined,
    token
  ) as Promise<MultiClusterService>;
}

export async function createMultiClusterService(
  service: any,
  token?: string
): Promise<MultiClusterService> {
  const apiVersion = await detectK0rdentApiVersion(token);

  // Ensure we have the correct apiVersion and kind
  const multiClusterService = {
    ...service,
    apiVersion: `${K0RDENT_GROUP}/${apiVersion}`,
    kind: 'MultiClusterService'
  };

  return k8sRequest(
    'POST',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/${MULTI_CLUSTER_SERVICE_PLURAL}`,
    multiClusterService,
    token
  ) as Promise<MultiClusterService>;
}

export async function deleteMultiClusterService(
  name: string,
  token?: string
): Promise<any> {
  const apiVersion = await detectK0rdentApiVersion(token);
  return k8sRequest(
    'DELETE',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/${MULTI_CLUSTER_SERVICE_PLURAL}/${name}`,
    undefined,
    token
  );
}

export async function updateMultiClusterService(
  name: string,
  resource: MultiClusterService,
  token?: string
): Promise<MultiClusterService> {
  const apiVersion = await detectK0rdentApiVersion(token);
  return k8sRequest(
    'PUT',
    `/apis/${K0RDENT_GROUP}/${apiVersion}/${MULTI_CLUSTER_SERVICE_PLURAL}/${name}`,
    resource,
    token
  ) as Promise<MultiClusterService>;
}

/**
 * Get Kubernetes events for a specific resource
 * @param name Resource name
 * @param namespace Resource namespace
 * @param kind Resource kind (e.g., 'ClusterDeployment')
 * @param token Optional auth token
 * @returns Promise with Kubernetes events
 */
export async function getKubernetesEvents(
  name: string,
  namespace: string = 'default',
  kind?: string,
  token?: string
): Promise<any> {
  // Build field selector for filtering events
  let fieldSelector = `involvedObject.name=${name},involvedObject.namespace=${namespace}`;
  if (kind) {
    fieldSelector += `,involvedObject.kind=${kind}`;
  }

  // Get events from the Kubernetes API
  return k8sRequest(
    'get',
    `/api/v1/events?fieldSelector=${encodeURIComponent(fieldSelector)}`,
    undefined,
    token
  );
}
