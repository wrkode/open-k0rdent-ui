import { NextRequest, NextResponse } from 'next/server';
import { getClusterDeployment } from '@/lib/k8s-client';
import axios from 'axios';
import fs from 'fs';
import https from 'https';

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
      
      // Use the k8s API directly to get the secret
      try {
        // Configure API access based on environment
        const getK8sApiConfig = () => {
          // Check if running in-cluster
          const isInCluster = typeof window === 'undefined' && 
            process.env.KUBERNETES_SERVICE_HOST && 
            process.env.KUBERNETES_SERVICE_PORT;
          
          let baseURL = '';
          let headers: Record<string, string> = {
            'Content-Type': 'application/json',
          };
          let httpsAgent: https.Agent | undefined;
          
          if (isInCluster) {
            // In-cluster configuration
            const host = process.env.KUBERNETES_SERVICE_HOST;
            const port = process.env.KUBERNETES_SERVICE_PORT;
            baseURL = `https://${host}:${port}`;
            
            // Service account token
            const tokenPath = '/var/run/secrets/kubernetes.io/serviceaccount/token';
            const caPath = '/var/run/secrets/kubernetes.io/serviceaccount/ca.crt';
            
            if (fs.existsSync(tokenPath)) {
              const token = fs.readFileSync(tokenPath, 'utf8');
              headers['Authorization'] = `Bearer ${token}`;
            }
            
            // CA certificate for TLS
            if (fs.existsSync(caPath)) {
              const ca = fs.readFileSync(caPath);
              httpsAgent = new https.Agent({
                ca,
                rejectUnauthorized: true,
              });
            }
          } else if (process.env.K8S_API_URL && process.env.KUBERNETES_TOKEN) {
            // Direct API access with token
            baseURL = process.env.K8S_API_URL;
            headers['Authorization'] = `Bearer ${process.env.KUBERNETES_TOKEN}`;
          } else {
            // Fall back to kubectl proxy for development
            baseURL = 'http://localhost:8001';
            console.log('Using kubectl proxy on localhost:8001');
          }
          
          return { baseURL, headers, httpsAgent };
        };
        
        // Get API configuration
        const config = getK8sApiConfig();
        const secretUrl = `/api/v1/namespaces/${namespace}/secrets/${secretName}`;
        const fullUrl = `${config.baseURL}${secretUrl}`;
        
        console.log(`Requesting secret via API: ${fullUrl}`);
        
        // Build axios request config
        const axiosConfig: any = {
          method: 'get',
          url: fullUrl,
          headers: config.headers
        };
        
        // Add HTTPS agent if needed (for in-cluster TLS)
        if (config.httpsAgent) {
          axiosConfig.httpsAgent = config.httpsAgent;
        }
        
        const response = await axios(axiosConfig);
        
        if (!response.data) {
          throw new Error(`Secret ${secretName} not found in namespace ${namespace}`);
        }
        
        // Extract the kubeconfig data from the secret
        const secretData = response.data.data;
        if (!secretData) {
          throw new Error('Secret exists but contains no data');
        }
        
        let kubeconfigData = '';
        if (secretData.kubeconfig) {
          kubeconfigData = secretData.kubeconfig;
        } else if (secretData.value) {
          kubeconfigData = secretData.value;
        } else {
          // If we can't find a recognized key, try to get first available key
          const firstKey = Object.keys(secretData)[0];
          if (firstKey) {
            kubeconfigData = secretData[firstKey];
          }
        }
        
        if (!kubeconfigData) {
          return NextResponse.json(
            { error: 'No kubeconfig data found in the secret' },
            { status: 404 }
          );
        }
        
        // Return the kubeconfig data
        return NextResponse.json({ 
          kubeconfig: kubeconfigData, 
          filename: `${clusterName}-kubeconfig.yaml` 
        });
        
      } catch (secretError: any) {
        console.error('Error fetching secret data:', secretError);
        
        // Determine the specific error
        const statusCode = secretError.response?.status || 500;
        let errorMessage = secretError.message;
        
        // Provide more specific error messages based on status code
        if (statusCode === 404) {
          errorMessage = `Secret ${secretName} not found in namespace ${namespace}`;
        } else if (statusCode === 403) {
          errorMessage = `Permission denied accessing secret ${secretName} in namespace ${namespace}`;
        } else if (secretError.code === 'ECONNREFUSED') {
          errorMessage = 'Unable to connect to Kubernetes API. Check your kubectl proxy or API server access.';
        }
        
        return NextResponse.json(
          { error: errorMessage },
          { status: statusCode }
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