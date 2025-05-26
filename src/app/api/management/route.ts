import { NextRequest, NextResponse } from 'next/server';
import { K0RDENT_GROUP, K0RDENT_VERSION, K0RDENT_PLURAL, detectK0rdentApiVersion } from '@/lib/k8s-client';
import axios from 'axios';
import fs from 'fs';
import https from 'https';

/**
 * Transforms a version string like "kcm-0-2-0" into a cleaner format like "v0.2.0"
 */
function formatVersion(versionString: string): string {
  // If it's already in a clean format, return it
  if (/^v\d+\.\d+\.\d+$/.test(versionString)) {
    return versionString;
  }
  
  // Try to match the pattern kcm-X-Y-Z 
  const match = versionString.match(/(?:kcm-)?(\d+)-(\d+)-(\d+)/);
  if (match) {
    const [_, major, minor, patch] = match;
    return `v${major}.${minor}.${patch}`;
  }
  
  // Try to match any digits sequences separated by non-digits
  const digitGroups = versionString.match(/\d+/g);
  if (digitGroups && digitGroups.length >= 2) {
    // Use at least 2 numbers as a version
    return `v${digitGroups.slice(0, 3).join('.')}`;
  }
  
  // If we can't parse it, return the original
  return versionString;
}

/**
 * API route to fetch k0rdent management information
 * Returns the Management CRD with version information
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // Default to kcm-system since that's where Management CRD is installed
  const namespace = searchParams.get('namespace') || 'kcm-system';
  
  try {
    // The management CRD name is typically 'kcm'
    const managementName = 'kcm';
    
    // Extract token from authorization header if present
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : null;
    
    // Detect the correct API version
    const apiVersion = await detectK0rdentApiVersion(token || undefined);
    
    // API endpoint path with dynamic version
    const apiURL = `/apis/${K0RDENT_GROUP}/${apiVersion}/managements/kcm`;
    
    // Check for in-cluster environment first
    const isInCluster = typeof window === 'undefined' && 
      process.env.KUBERNETES_SERVICE_HOST && 
      process.env.KUBERNETES_SERVICE_PORT;
    
    let managementData;
    
    if (isInCluster) {
      // For in-cluster configuration, read the service account token
      const tokenPath = '/var/run/secrets/kubernetes.io/serviceaccount/token';
      const caPath = '/var/run/secrets/kubernetes.io/serviceaccount/ca.crt';
      
      if (fs.existsSync(tokenPath) && fs.existsSync(caPath)) {
        const serviceAccountToken = fs.readFileSync(tokenPath, 'utf8');
        const ca = fs.readFileSync(caPath);
        const host = process.env.KUBERNETES_SERVICE_HOST;
        const port = process.env.KUBERNETES_SERVICE_PORT;
        const baseURL = `https://${host}:${port}`;
        
        // Setup HTTPS agent with the cluster's CA
        const httpsAgent = new https.Agent({
          ca,
          rejectUnauthorized: true,
        });
        
        try {
          // Make the request using in-cluster authentication
          const response = await axios({
            method: 'GET',
            url: apiURL,
            baseURL,
            headers: {
              'Authorization': `Bearer ${serviceAccountToken}`,
              'Content-Type': 'application/json'
            },
            httpsAgent,
          });
          
          managementData = response.data;
        } catch (inClusterError: any) {
          console.error('In-cluster API request failed:', inClusterError.message);
          // Try to fall back to the kubectl proxy if direct request fails
        }
      }
    }
    
    // If managementData is not yet set and a token is provided, try to use it directly with the K8s API
    if (!managementData && token && process.env.K8S_API_URL) {
      try {
        const baseURL = process.env.K8S_API_URL;
        
        // Make the request using the provided token
        const response = await axios({
          method: 'GET',
          url: apiURL,
          baseURL,
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        managementData = response.data;
      } catch (tokenError: any) {
        console.error('Token-based API request failed:', tokenError.message);
        // Fall back to kubectl proxy if token-based request fails
      }
    }
    
    // If still no data, fall back to kubectl proxy
    if (!managementData) {
      try {
        // Make the request through the kubectl proxy
        const response = await axios.get(`http://localhost:8001${apiURL}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        managementData = response.data;
      } catch (proxyError: any) {
        console.error('Kubectl proxy request failed:', proxyError.message);
        throw new Error('Failed to connect to Kubernetes API: ' + proxyError.message);
      }
    }
    
    if (!managementData) {
      throw new Error('No data returned from Kubernetes API');
    }
    
    // Look for the version in both status.release and spec.release
    const rawVersion = managementData.status?.release || managementData.spec?.release || 'Unknown';
    
    // Format the version into a cleaner format
    const formattedVersion = formatVersion(rawVersion);
    
    console.log(`Found k0rdent version: ${rawVersion}, formatted as: ${formattedVersion}`);
    
    // Return the management data with focus on version
    return NextResponse.json({
      version: formattedVersion,
      rawVersion: rawVersion,
      management: managementData
    });
  } catch (error: any) {
    console.error('Error fetching k0rdent management info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch k0rdent version: ' + error.message },
      { status: 500 }
    );
  }
} 