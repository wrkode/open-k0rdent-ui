import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { exec } from 'child_process';
import { promisify } from 'util';
import { checkK0rdentCRDsExist } from '@/lib/k8s-client';
import https from 'https';
import fs from 'fs';

const execAsync = promisify(exec);

export async function GET(request: NextRequest) {
  try {
    // Check for in-cluster environment first
    const isInCluster = typeof window === 'undefined' && 
      process.env.KUBERNETES_SERVICE_HOST && 
      process.env.KUBERNETES_SERVICE_PORT;
    
    if (isInCluster) {
      try {
        // For in-cluster configuration, read the service account token
        const tokenPath = '/var/run/secrets/kubernetes.io/serviceaccount/token';
        const caPath = '/var/run/secrets/kubernetes.io/serviceaccount/ca.crt';
        
        if (fs.existsSync(tokenPath) && fs.existsSync(caPath)) {
          const serviceAccountToken = fs.readFileSync(tokenPath, 'utf8');
          const ca = fs.readFileSync(caPath);
          const host = process.env.KUBERNETES_SERVICE_HOST;
          const port = process.env.KUBERNETES_SERVICE_PORT;
          const baseURL = `https://${host}:${port}`;
          
          // Check API access using service account token
          try {
            const httpsAgent = new https.Agent({
              ca,
              rejectUnauthorized: true,
            });
            
            // Try to access the API server
            const response = await axios({
              method: 'GET',
              url: '/api',
              baseURL,
              headers: {
                'Authorization': `Bearer ${serviceAccountToken}`,
              },
              httpsAgent,
            });
            
            if (response.status === 200) {
              // Get namespace from the mounted service account
              const nsPath = '/var/run/secrets/kubernetes.io/serviceaccount/namespace';
              const namespace = fs.existsSync(nsPath) 
                ? fs.readFileSync(nsPath, 'utf8')
                : 'unknown';
              
              // Successfully connected using service account
              return NextResponse.json({
                connected: true,
                usingProxy: false,
                context: `Service Account (${namespace})`,
                mode: 'in-cluster',
              });
            }
          } catch (inClusterError) {
            console.error('In-cluster connection test failed:', inClusterError);
            // Even if the direct test fails, we're still in-cluster
            // and might be able to access the API via client libs
            
            // Try the CRDs check to verify if we can access the API indirectly
            try {
              const crdsExist = await checkK0rdentCRDsExist();
              if (crdsExist) {
                return NextResponse.json({
                  connected: true,
                  usingProxy: false,
                  context: 'Service Account',
                  mode: 'in-cluster',
                });
              }
            } catch (crdCheckError) {
              console.error('CRD check failed:', crdCheckError);
            }
          }
        }
      } catch (serviceAccountError) {
        console.error('Error with service account authentication:', serviceAccountError);
      }
    }
    
    // Extract token from authorization header if present
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : null;
    
    // If a token is provided, try to use it directly with the K8s API
    if (token && process.env.K8S_API_URL) {
      try {
        let baseURL = process.env.K8S_API_URL;
        let httpsAgent: https.Agent | undefined;
        
        // For in-cluster configuration
        if (isInCluster) {
          const host = process.env.KUBERNETES_SERVICE_HOST;
          const port = process.env.KUBERNETES_SERVICE_PORT;
          baseURL = `https://${host}:${port}`;
          
          // Load CA certificate for in-cluster communication
          const caPath = '/var/run/secrets/kubernetes.io/serviceaccount/ca.crt';
          if (fs.existsSync(caPath)) {
            const ca = fs.readFileSync(caPath);
            httpsAgent = new https.Agent({
              ca,
              rejectUnauthorized: true,
            });
          }
        }
        
        // Check API access with token
        const response = await axios({
          method: 'GET',
          url: '/api',
          baseURL,
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          httpsAgent,
        });
        
        // If successful, check user info
        if (response.status === 200) {
          // Get user info
          const userResponse = await axios({
            method: 'POST',
            url: '/apis/authentication.k8s.io/v1/selfsubjectreviews',
            baseURL,
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            httpsAgent,
            data: {},
          });
          
          const username = userResponse.data?.status?.userInfo?.username || 'unknown';
          
          return NextResponse.json({
            connected: true,
            usingProxy: false,
            context: username,
            mode: isInCluster ? 'in-cluster' : 'direct',
          });
        }
      } catch (directError) {
        console.error('Error with direct K8s connection:', directError);
        // Fall back to kubectl proxy if direct connection fails
      }
    }
    
    // Fall back to checking kubectl proxy
    try {
      await axios.get('http://localhost:8001/api');
      
      // If we're in development, get the current kubectl context
      if (process.env.NODE_ENV === 'development') {
        try {
          const { stdout } = await execAsync('kubectl config current-context');
          return NextResponse.json({
            connected: true,
            usingProxy: true,
            context: stdout.trim(),
            mode: 'development'
          });
        } catch (contextError: any) {
          return NextResponse.json({
            connected: true,
            usingProxy: true,
            context: 'unknown',
            error: contextError.message,
            mode: 'development'
          });
        }
      } else {
        // In production with proxy connection
        return NextResponse.json({
          connected: true,
          usingProxy: true,
          mode: 'production'
        });
      }
    } catch (proxyError: any) {
      // Final fallback: If we're in-cluster, but couldn't confirm with direct checks,
      // do a simple check if we can access the Kubernetes resources
      if (isInCluster) {
        try {
          const crdsExist = await checkK0rdentCRDsExist();
          if (crdsExist) {
            return NextResponse.json({
              connected: true,
              usingProxy: false,
              context: 'Service Account',
              mode: 'in-cluster',
            });
          }
        } catch (finalCheckError) {
          console.error('Final CRD check failed:', finalCheckError);
        }
      }
      
      // If proxy check failed, return disconnected status
      return NextResponse.json({
        connected: false,
        usingProxy: false,
        error: 'No Kubernetes API connection available',
        mode: process.env.NODE_ENV
      });
    }
  } catch (error: any) {
    console.error('Error checking kube context:', error);
    return NextResponse.json({
      connected: false,
      error: error.message || 'Failed to check Kubernetes context',
      mode: process.env.NODE_ENV
    }, { status: 500 });
  }
} 