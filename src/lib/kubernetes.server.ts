import {
  ApiextensionsV1Api,
  AppsV1Api,
  CoreV1Api,
  CustomObjectsApi,
  KubeConfig
} from '@kubernetes/client-node';

// Create a new KubeConfig instance
const kc = new KubeConfig();

// Load the configuration from the default location
kc.loadFromDefault();

// Check for bearer token in development mode
if (process.env.NODE_ENV === 'development') {
  if (!process.env.SERVICE_ACCOUNT_BEARER_TOKEN) {
    throw new Error(
      'SERVICE_ACCOUNT_BEARER_TOKEN environment variable is required in development mode. Please run `make setup-service-account-auth` from cluster-install to generate a token.'
    );
  }
}

// Override the token with our service account token
if (process.env.SERVICE_ACCOUNT_BEARER_TOKEN) {
  const currentUser = kc.getCurrentUser();
  if (currentUser) {
    // Create a new user object with the updated token
    const updatedUser = {
      ...currentUser,
      token: process.env.SERVICE_ACCOUNT_BEARER_TOKEN
    };
    kc.users = [updatedUser];
  }
} else {
  // TODO: Overhaul this to indicate runtime that the token is not defined
  // ? Alternatively, the token mechanism can be resolved through auth.
  // throw new Error('SERVICE_ACCOUNT_BEARER_TOKEN is not defined');
  // TODO: Investigate and create alternative mechanisms for authentication https://github.com/k0rdent/k0rdent-ui/issues/173
}

// Export the configured clients
export const k8sClient = kc.makeApiClient(CoreV1Api);
export const k8sAppsClient = kc.makeApiClient(AppsV1Api);
export const k8sCustomObjectsClient = kc.makeApiClient(CustomObjectsApi);
export const k8sApiExtensionsClient = kc.makeApiClient(ApiextensionsV1Api);

export const getKubeConfig = async () => {
  return await kc;
};

// Export the config for direct access if needed
export const k8sConfig = kc;
