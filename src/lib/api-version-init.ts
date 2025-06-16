import { detectK0rdentApiVersion } from './k8s-client';

// Initialize API version detection
export async function initializeApiVersion(): Promise<string> {
  try {
    // Detect the API version
    const apiVersion = await detectK0rdentApiVersion();
    return apiVersion;
  } catch (error) {
    console.error('Failed to detect k0rdent API version:', error);
    throw error;
  }
}
