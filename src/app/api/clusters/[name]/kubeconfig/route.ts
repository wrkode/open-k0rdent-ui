import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { getClusterDeployment } from '@/lib/k8s-client';

const execPromise = promisify(exec);

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  const clusterName = name;
  const { searchParams } = new URL(request.url);
  // Default to kcm-system namespace which is where k0rdent clusters are typically installed
  const requestNamespace = searchParams.get('namespace') || 'kcm-system';
  
  try {
    console.log(`Looking up cluster ${clusterName} in namespace ${requestNamespace}`);
    
    // Get the cluster namespace
    try {
      const cluster = await getClusterDeployment(clusterName, requestNamespace);
      const namespace = cluster.metadata.namespace || requestNamespace;
      
      // The kubeconfig secret typically follows the pattern {cluster-name}-kubeconfig
      const secretName = `${clusterName}-kubeconfig`;
      
      console.log(`Fetching kubeconfig secret "${secretName}" in namespace "${namespace}"`);
      
      // First, check if the secret exists
      try {
        await execPromise(`kubectl get secret ${secretName} -n ${namespace}`);
      } catch (error) {
        console.error(`Secret ${secretName} not found in namespace ${namespace}:`, error);
        return NextResponse.json(
          { error: `Secret ${secretName} not found in namespace ${namespace}` },
          { status: 404 }
        );
      }
      
      // Try to get the secret data
      try {
        const { stdout: dataKeys } = await execPromise(
          `kubectl get secret ${secretName} -n ${namespace} -o jsonpath="{.data}"`
        );
        
        console.log('Available data keys:', dataKeys);

        let kubeconfigData = '';
        
        // Try with different key names
        if (dataKeys.includes('"value"')) {
          const { stdout } = await execPromise(
            `kubectl get secret ${secretName} -n ${namespace} -o jsonpath="{.data.value}"`
          );
          kubeconfigData = stdout.trim();
        } else if (dataKeys.includes('"kubeconfig"')) {
          const { stdout } = await execPromise(
            `kubectl get secret ${secretName} -n ${namespace} -o jsonpath="{.data.kubeconfig}"`
          );
          kubeconfigData = stdout.trim();
        } else {
          // If we can't find a recognized key, dump all the data
          console.log('No recognized key found, trying to get first available key');
          const keys = JSON.parse(dataKeys);
          const firstKey = Object.keys(keys)[0];
          if (firstKey) {
            const { stdout } = await execPromise(
              `kubectl get secret ${secretName} -n ${namespace} -o jsonpath="{.data['${firstKey}']}"`
            );
            kubeconfigData = stdout.trim();
          }
        }
        
        if (!kubeconfigData) {
          return NextResponse.json(
            { error: 'No kubeconfig data found in the secret' },
            { status: 404 }
          );
        }
        
        return NextResponse.json({ 
          kubeconfig: kubeconfigData, 
          filename: `${clusterName}-kubeconfig.yaml` 
        });
        
      } catch (secretError) {
        console.error('Error fetching secret data:', secretError);
        return NextResponse.json(
          { error: `Error fetching secret data: ${secretError instanceof Error ? secretError.message : String(secretError)}` },
          { status: 500 }
        );
      }
      
    } catch (clusterError) {
      console.error(`Error finding cluster ${clusterName}:`, clusterError);
      return NextResponse.json(
        { error: `Cluster not found: ${clusterError instanceof Error ? clusterError.message : String(clusterError)}` },
        { status: 404 }
      );
    }
    
  } catch (error) {
    console.error('Error retrieving kubeconfig:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An error occurred' },
      { status: 500 }
    );
  }
} 