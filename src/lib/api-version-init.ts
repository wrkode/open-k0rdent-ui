import { detectK0rdentApiVersion } from './k8s-client';

// Initialize API version detection
export async function initializeApiVersion(): Promise<string> {
  try {
    // Detect the API version
    const apiVersion = await detectK0rdentApiVersion();
    console.log(`Initialized k0rdent API version: ${apiVersion}`);
    return apiVersion;
  } catch (error) {
    console.error('Failed to detect k0rdent API version:', error);
    throw error;
  }
}

// Export a function to be called at app initialization
export function setupApiVersionDetection() {
  // Initialize the API version detection in the background
  // We don't await this because we want the app to load even if this fails
  initializeApiVersion()
    .then((version) => {
      console.log(`Successfully detected k0rdent API version: ${version}`);
    })
    .catch((error) => {
      console.error('API version detection failed:', error);
    });
}
