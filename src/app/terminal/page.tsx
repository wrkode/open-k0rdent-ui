'use client';

import { useState, Suspense } from "react";
import dynamic from 'next/dynamic';

// Dynamically import the Terminal component with SSR disabled
const Terminal = dynamic(() => import("@/components/terminal/Terminal"), {
  ssr: false, // This ensures the component only loads on the client side
  loading: () => <div className="h-64 flex items-center justify-center">Loading terminal...</div>
});

// Loading fallback component
function LoadingFallback() {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}

export default function TerminalPage() {
  const [terminalKey, setTerminalKey] = useState(0);

  const executeCommand = (command: string) => {
    // Force re-render of terminal with the command
    setTerminalKey(prev => prev + 1);
    
    // Use try-catch to handle localStorage access safely
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('lastCommand', command);
      }
    } catch (error) {
      console.error('Error accessing localStorage:', error);
    }
    
    return command;
  };

  const getLastCommand = () => {
    if (typeof window !== 'undefined' && terminalKey > 0) {
      try {
        return localStorage.getItem('lastCommand') || undefined;
      } catch (error) {
        console.error('Error accessing localStorage:', error);
      }
    }
    return undefined;
  };

  return (
    <div className="space-y-6">    
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Kubernetes Terminal</h1>
        <p className="text-gray-500 text-sm">
          Interactive kubectl terminal connected to your current cluster
        </p>
      </div>
      
      {/* Full-width Terminal */}
      <div className="w-full">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="border border-gray-200 rounded-md overflow-hidden mb-2">
            <Suspense fallback={<LoadingFallback />}>
              <Terminal key={terminalKey} defaultCommand={getLastCommand()} />
            </Suspense>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Type <code className="bg-gray-100 px-1 rounded">help</code> to see available commands. Use arrow keys for command history.
          </p>
        </div>
      </div>
      
      {/* Commands Section - Below Terminal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Quick Commands */}
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-md font-semibold mb-3">Quick Commands</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button 
              onClick={() => executeCommand("kubectl get nodes")}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-mono text-xs py-1 px-2 rounded border border-blue-100 text-left"
            >
              kubectl get nodes
            </button>
            <button 
              onClick={() => executeCommand("kubectl get pods -A")}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-mono text-xs py-1 px-2 rounded border border-blue-100 text-left"
            >
              kubectl get pods -A
            </button>
            <button 
              onClick={() => executeCommand("kubectl get namespaces")}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-mono text-xs py-1 px-2 rounded border border-blue-100 text-left"
            >
              kubectl get namespaces
            </button>
            <button 
              onClick={() => executeCommand("kubectl cluster-info")}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-mono text-xs py-1 px-2 rounded border border-blue-100 text-left"
            >
              kubectl cluster-info
            </button>
            <button 
              onClick={() => executeCommand("kubectl version")}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-mono text-xs py-1 px-2 rounded border border-blue-100 text-left"
            >
              kubectl version
            </button>
            <button 
              onClick={() => executeCommand("kubectl get deployments -A")}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-mono text-xs py-1 px-2 rounded border border-blue-100 text-left"
            >
              kubectl get deployments -A
            </button>
          </div>
        </div>
        
        {/* Available Commands */}
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-md font-semibold mb-3">Available Commands</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <div className="font-mono bg-gray-100 text-gray-800 px-2 py-1 rounded">kubectl get</div>
              <p className="text-gray-600 mt-1 text-xs">List resources (pods, services, deployments)</p>
            </div>
            <div>
              <div className="font-mono bg-gray-100 text-gray-800 px-2 py-1 rounded">kubectl describe</div>
              <p className="text-gray-600 mt-1 text-xs">Show detailed information about resources</p>
            </div>
            <div>
              <div className="font-mono bg-gray-100 text-gray-800 px-2 py-1 rounded">kubectl version</div>
              <p className="text-gray-600 mt-1 text-xs">Show client and server versions</p>
            </div>
            <div>
              <div className="font-mono bg-gray-100 text-gray-800 px-2 py-1 rounded">kubectl cluster-info</div>
              <p className="text-gray-600 mt-1 text-xs">Display cluster information</p>
            </div>
            <div>
              <div className="font-mono bg-gray-100 text-gray-800 px-2 py-1 rounded">help</div>
              <p className="text-gray-600 mt-1 text-xs">Show available commands</p>
            </div>
            <div>
              <div className="font-mono bg-gray-100 text-gray-800 px-2 py-1 rounded">clear</div>
              <p className="text-gray-600 mt-1 text-xs">Clear the terminal screen</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 