import { NextRequest, NextResponse } from 'next/server';
import { K0RDENT_GROUP, K0RDENT_VERSION, K0RDENT_PLURAL } from '@/lib/k8s-client';
import axios from 'axios';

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
    
    // Direct API request using the URL pattern we observed from kubectl
    const apiURL = '/apis/k0rdent.mirantis.com/v1alpha1/managements/kcm';
    
    // Make the request through the kubectl proxy
    const response = await axios.get(`http://localhost:8001${apiURL}`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response || !response.data) {
      throw new Error('No data returned from Kubernetes API');
    }
    
    const managementData = response.data;
    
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
      { error: 'Failed to fetch k0rdent version' },
      { status: 500 }
    );
  }
} 