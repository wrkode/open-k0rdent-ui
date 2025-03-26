'use client';

import { useState, useEffect } from 'react';
import { ClusterDeployment } from '@/lib/k8s-client';
import WorldMap from './WorldMap';

interface ClusterLocation {
  name: string;
  region: string;
  coords: {
    x: number;
    y: number;
  };
  status: 'Ready' | 'Pending' | 'Error';
  isActive: boolean;
}

interface Props {
  clusters: ClusterDeployment[];
}

// Map coordinates for popular cloud regions
const regionCoordinates: Record<string, { x: number; y: number }> = {
  // AWS Regions
  'us-east-1': { x: 25, y: 40 },      // N. Virginia
  'us-east-2': { x: 22, y: 38 },      // Ohio
  'us-west-1': { x: 13, y: 38 },      // N. California
  'us-west-2': { x: 15, y: 36 },      // Oregon
  'ca-central-1': { x: 22, y: 32 },   // Canada
  'eu-west-1': { x: 47, y: 34 },      // Ireland
  'eu-west-2': { x: 48, y: 32 },      // London
  'eu-west-3': { x: 49, y: 34 },      // Paris
  'eu-central-1': { x: 51, y: 33 },   // Frankfurt
  'eu-north-1': { x: 53, y: 25 },     // Stockholm
  'ap-northeast-1': { x: 80, y: 37 }, // Tokyo
  'ap-northeast-2': { x: 78, y: 38 }, // Seoul
  'ap-northeast-3': { x: 80, y: 38 }, // Osaka
  'ap-southeast-1': { x: 75, y: 53 }, // Singapore
  'ap-southeast-2': { x: 85, y: 65 }, // Sydney
  'ap-south-1': { x: 65, y: 48 },     // Mumbai
  'sa-east-1': { x: 32, y: 63 },      // São Paulo
  
  // Azure regions
  'eastus': { x: 25, y: 40 },
  'eastus2': { x: 26, y: 39 },
  'centralus': { x: 20, y: 38 },
  'northcentralus': { x: 22, y: 36 },
  'southcentralus': { x: 20, y: 42 },
  'westus': { x: 13, y: 38 },
  'westus2': { x: 14, y: 37 },
  'westcentralus': { x: 16, y: 38 },
  'canadacentral': { x: 22, y: 32 },
  'canadaeast': { x: 24, y: 32 },
  'northeurope': { x: 47, y: 32 },
  'westeurope': { x: 50, y: 34 },
  'uksouth': { x: 48, y: 32 },
  'ukwest': { x: 47, y: 31 },
  'francecentral': { x: 49, y: 34 },
  'germanywestcentral': { x: 51, y: 33 },
  'norwayeast': { x: 52, y: 28 },
  
  // Google Cloud regions
  'us-central1': { x: 22, y: 38 },    // Iowa
  'us-east1': { x: 25, y: 40 },       // South Carolina
  'us-east4': { x: 24, y: 39 },       // N. Virginia
  'us-west1': { x: 13, y: 37 },       // Oregon
  'us-west2': { x: 14, y: 39 },       // Los Angeles
  'northamerica-northeast1': { x: 24, y: 32 }, // Montreal
  'europe-west1': { x: 49, y: 35 },   // Belgium
  'europe-west2': { x: 48, y: 32 },   // London
  'europe-west3': { x: 51, y: 33 },   // Frankfurt
  'europe-west4': { x: 51, y: 30 },   // Netherlands
  'europe-north1': { x: 53, y: 25 },  // Finland
  'asia-east1': { x: 78, y: 45 },     // Taiwan
  'asia-east2': { x: 75, y: 45 },     // Hong Kong
  'asia-northeast1': { x: 80, y: 37 }, // Tokyo
  'asia-northeast2': { x: 78, y: 38 }, // Osaka
  'asia-south1': { x: 65, y: 48 },     // Mumbai
  'asia-southeast1': { x: 75, y: 53 }, // Singapore
  'australia-southeast1': { x: 85, y: 65 }, // Sydney
  
  // Default for unknown regions
  'default': { x: 50, y: 50 }
};

export default function ClusterMap({ clusters }: Props) {
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);
  const [clusterLocations, setClusterLocations] = useState<ClusterLocation[]>([]);
  
  useEffect(() => {
    // Transform clusters data into map locations
    const locations = clusters.map(cluster => {
      const region = cluster.spec.config.region || 'default';
      const coords = regionCoordinates[region] || regionCoordinates['default'];
      
      return {
        name: cluster.metadata.name,
        region: region,
        coords: coords,
        status: cluster.status?.conditions?.some(c => c.type === 'Ready' && c.status === 'True') 
          ? 'Ready' as const
          : 'Pending' as const,
        isActive: false
      };
    });
    
    setClusterLocations(locations);
  }, [clusters]);
  
  const handleClusterHover = (clusterName: string | null) => {
    setSelectedCluster(clusterName);
    
    setClusterLocations(prev => 
      prev.map(location => ({
        ...location,
        isActive: clusterName ? location.name === clusterName : false
      }))
    );
  };
  
  const handleClusterClick = (clusterName: string) => {
    // Navigate to cluster details
    window.location.href = `/clusters/${clusterName}`;
  };
  
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-lg font-semibold">Cluster Map</h2>
      </div>
      <div className="p-2 relative h-80 bg-gray-50">
        {/* World Map background */}
        <div className="w-full h-full relative">
          <div className="absolute inset-0">
            <WorldMap />
          </div>
          
          {/* Define glow filter for markers */}
          <svg width="0" height="0">
            <defs>
              <filter id="glow-green" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <filter id="glow-yellow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <radialGradient id="ready-marker" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                <stop offset="10%" stopColor="#10B981" stopOpacity="1" />
                <stop offset="100%" stopColor="#059669" stopOpacity="1" />
              </radialGradient>
              <radialGradient id="pending-marker" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                <stop offset="10%" stopColor="#F59E0B" stopOpacity="1" />
                <stop offset="100%" stopColor="#D97706" stopOpacity="1" />
              </radialGradient>
            </defs>
          </svg>
          
          {/* Cluster Markers */}
          <div className="absolute inset-0">
            {clusterLocations.map((location, index) => (
              <div 
                key={index}
                className={`absolute transition-all duration-300 ease-in-out transform cursor-pointer ${
                  location.isActive ? 'scale-150 z-10' : 'scale-100 z-0'
                }`}
                style={{
                  left: `${location.coords.x}%`,
                  top: `${location.coords.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                onMouseEnter={() => handleClusterHover(location.name)}
                onMouseLeave={() => handleClusterHover(null)}
                onClick={() => handleClusterClick(location.name)}
              >
                {/* Outer glow effect */}
                <div 
                  className={`absolute rounded-full ${
                    location.status === 'Ready' ? 'bg-green-500' : 'bg-yellow-500'
                  } opacity-30 animate-ping`} 
                  style={{ 
                    width: '12px', 
                    height: '12px', 
                    top: '-3px', 
                    left: '-3px', 
                    animationDuration: '3s'
                  }}
                />
                
                {/* Marker */}
                <svg 
                  width="7" 
                  height="7" 
                  viewBox="0 0 7 7"
                  style={{
                    filter: location.status === 'Ready' 
                      ? 'url(#glow-green)' 
                      : 'url(#glow-yellow)'
                  }}
                >
                  <circle 
                    cx="3.5" 
                    cy="3.5" 
                    r="3.5" 
                    fill={location.status === 'Ready' ? 'url(#ready-marker)' : 'url(#pending-marker)'} 
                  />
                </svg>
                
                {/* Tooltip */}
                {location.isActive && (
                  <div className="absolute top-5 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs py-1.5 px-3 rounded shadow-lg z-20 border border-gray-700">
                    <div className="font-medium">{location.name}</div>
                    <div className="text-[10px] text-gray-300 mb-1">{location.region}</div>
                    <div className={`text-[10px] flex items-center gap-1.5 ${
                      location.status === 'Ready' ? 'text-green-400' : 'text-yellow-400'
                    }`}>
                      <span className={`inline-block w-2 h-2 rounded-full ${
                        location.status === 'Ready' ? 'bg-green-500' : 'bg-yellow-500'
                      }`}></span>
                      {location.status}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}