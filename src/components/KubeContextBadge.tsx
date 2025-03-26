'use client';

import React, { useEffect, useState } from 'react';

type ContextData = {
  connected: boolean;
  usingProxy: boolean;
  context?: string;
  error?: string;
  mode: string;
};

export default function KubeContextBadge() {
  const [contextData, setContextData] = useState<ContextData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContext = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/kube-context');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch context: ${response.status}`);
        }
        
        const data = await response.json();
        setContextData(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching Kubernetes context:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchContext();
    
    // Refresh the context every 30 seconds
    const intervalId = setInterval(fetchContext, 30000);
    
    return () => clearInterval(intervalId);
  }, []);

  if (isLoading) {
    return (
      <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-300 text-gray-800">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        Error: {error}
      </div>
    );
  }

  if (!contextData) {
    return (
      <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        No connection
      </div>
    );
  }

  // Background and text colors based on connection status
  let bgColor, textColor, message;
  
  if (contextData.connected) {
    // Connected via proxy
    if (contextData.usingProxy) {
      bgColor = 'bg-green-100';
      textColor = 'text-green-800';
      message = `kubectl proxy: ${contextData.context || 'unknown'}`;
    } else {
      // Direct connection
      bgColor = 'bg-green-100';
      textColor = 'text-green-800';
      message = `Direct: ${contextData.context || 'unknown'}`;
    }
  } else {
    // Not connected
    bgColor = 'bg-red-100';
    textColor = 'text-red-800';
    message = 'Not connected';
  }

  return (
    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
      {message}
    </div>
  );
} 