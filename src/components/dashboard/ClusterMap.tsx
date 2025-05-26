'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { ClusterDeployment } from '@/lib/k8s-client';
import { ChevronDown, ChevronUp } from 'lucide-react';

// Dynamically import the map component to avoid SSR issues
const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-50 flex items-center justify-center">
      <div className="text-gray-500">Loading map...</div>
    </div>
  )
});

interface ClusterLocation {
  name: string;
  region: string;
  coords: {
    lat: number;
    lng: number;
  };
  status: 'Ready' | 'Pending' | 'Error';
  isActive: boolean;
}

interface Props {
  clusters: ClusterDeployment[];
}

// Map coordinates for popular cloud regions (real world coordinates)
const regionCoordinates: Record<string, { lat: number; lng: number }> = {
  // AWS Regions
  'us-east-1': { lat: 38.9072, lng: -77.0369 },    // N. Virginia
  'us-east-2': { lat: 39.9612, lng: -82.9988 },    // Ohio
  'us-west-1': { lat: 37.7749, lng: -122.4194 },   // N. California
  'us-west-2': { lat: 45.5152, lng: -122.6784 },   // Oregon
  'ca-central-1': { lat: 43.6532, lng: -79.3832 }, // Canada Central
  'eu-west-1': { lat: 53.4084, lng: -8.2439 },     // Ireland
  'eu-west-2': { lat: 51.5074, lng: -0.1278 },     // London
  'eu-west-3': { lat: 48.8566, lng: 2.3522 },      // Paris
  'eu-central-1': { lat: 50.1109, lng: 8.6821 },   // Frankfurt
  'eu-north-1': { lat: 59.3293, lng: 18.0686 },    // Stockholm
  'ap-northeast-1': { lat: 35.6762, lng: 139.6503 }, // Tokyo
  'ap-northeast-2': { lat: 37.5665, lng: 126.9780 }, // Seoul
  'ap-northeast-3': { lat: 34.6937, lng: 135.5023 }, // Osaka
  'ap-southeast-1': { lat: 1.3521, lng: 103.8198 },  // Singapore
  'ap-southeast-2': { lat: -33.8688, lng: 151.2093 }, // Sydney
  'ap-south-1': { lat: 19.0760, lng: 72.8777 },      // Mumbai
  'sa-east-1': { lat: -23.5505, lng: -46.6333 },     // São Paulo
  
  // Azure regions
  'eastus': { lat: 37.3719, lng: -79.8164 },        // East US
  'eastus2': { lat: 36.6681, lng: -78.3889 },       // East US 2
  'centralus': { lat: 41.5868, lng: -93.6250 },     // Central US
  'northcentralus': { lat: 41.8781, lng: -87.6298 }, // North Central US
  'southcentralus': { lat: 29.4167, lng: -98.5000 }, // South Central US
  'westus': { lat: 37.783, lng: -122.417 },         // West US
  'westus2': { lat: 47.233, lng: -119.852 },        // West US 2
  'westcentralus': { lat: 40.890, lng: -110.234 },  // West Central US
  'canadacentral': { lat: 43.653, lng: -79.383 },   // Canada Central
  'canadaeast': { lat: 46.817, lng: -71.217 },      // Canada East
  'northeurope': { lat: 53.3478, lng: -6.2597 },    // North Europe (Ireland)
  'westeurope': { lat: 52.3667, lng: 4.9000 },      // West Europe (Netherlands)
  'uksouth': { lat: 50.941, lng: -0.799 },          // UK South
  'ukwest': { lat: 53.427, lng: -3.084 },           // UK West
  'francecentral': { lat: 46.3772, lng: 2.3730 },   // France Central
  'germanywestcentral': { lat: 50.110, lng: 8.682 }, // Germany West Central
  'norwayeast': { lat: 59.913, lng: 10.752 },       // Norway East
  
  // Google Cloud regions
  'us-central1': { lat: 41.2619, lng: -95.8608 },   // Iowa
  'us-east1': { lat: 33.196, lng: -80.013 },        // South Carolina
  'us-east4': { lat: 37.478, lng: -76.453 },        // N. Virginia
  'us-west1': { lat: 45.5152, lng: -122.6784 },     // Oregon
  'us-west2': { lat: 34.0522, lng: -118.2437 },     // Los Angeles
  'us-west3': { lat: 40.7589, lng: -111.8883 },     // Salt Lake City
  'us-west4': { lat: 36.175, lng: -115.137 },       // Las Vegas
  'northamerica-northeast1': { lat: 45.5017, lng: -73.5673 }, // Montreal
  'northamerica-northeast2': { lat: 43.70011, lng: -79.4163 }, // Toronto
  'europe-west1': { lat: 50.8503, lng: 4.3517 },    // Belgium
  'europe-west2': { lat: 51.5074, lng: -0.1278 },   // London
  'europe-west3': { lat: 50.1109, lng: 8.6821 },    // Frankfurt
  'europe-west4': { lat: 52.3676, lng: 4.9041 },    // Netherlands
  'europe-west6': { lat: 47.3769, lng: 8.5417 },    // Zurich
  'europe-north1': { lat: 60.5693, lng: 27.1878 },  // Finland
  'europe-central2': { lat: 52.2297, lng: 21.0122 }, // Warsaw
  'asia-east1': { lat: 24.0518, lng: 120.5161 },     // Taiwan
  'asia-east2': { lat: 22.3193, lng: 114.1694 },     // Hong Kong
  'asia-northeast1': { lat: 35.6762, lng: 139.6503 }, // Tokyo
  'asia-northeast2': { lat: 34.6937, lng: 135.5023 }, // Osaka
  'asia-northeast3': { lat: 37.5665, lng: 126.9780 }, // Seoul
  'asia-south1': { lat: 19.0760, lng: 72.8777 },      // Mumbai
  'asia-south2': { lat: 28.7041, lng: 77.1025 },      // Delhi
  'asia-southeast1': { lat: 1.3521, lng: 103.8198 },  // Singapore
  'asia-southeast2': { lat: -6.2088, lng: 106.8456 }, // Jakarta
  'australia-southeast1': { lat: -33.8688, lng: 151.2093 }, // Sydney
  'australia-southeast2': { lat: -37.8136, lng: 144.9631 }, // Melbourne
  
  // Additional major cloud regions
  'ap-east-1': { lat: 22.3193, lng: 114.1694 },      // Hong Kong (AWS)
  'me-south-1': { lat: 26.0667, lng: 50.5577 },      // Bahrain (AWS)
  'af-south-1': { lat: -33.9249, lng: 18.4241 },     // Cape Town (AWS)
  'eu-south-1': { lat: 45.4642, lng: 9.1900 },       // Milan (AWS)
  'me-central-1': { lat: 25.2048, lng: 55.2708 },    // UAE (AWS)
  
  // Default for unknown regions (center of map)
  'default': { lat: 40.7128, lng: -74.0060 }
};

export default function ClusterMap({ clusters }: Props) {
  const [clusterLocations, setClusterLocations] = useState<ClusterLocation[]>([]);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // Load collapsed state from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('clusterMapCollapsed');
    if (savedState !== null) {
      setIsCollapsed(JSON.parse(savedState));
    }
  }, []);
  
  // Save collapsed state to localStorage whenever it changes
  const toggleCollapsed = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem('clusterMapCollapsed', JSON.stringify(newState));
  };
  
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
  
  const handleClusterClick = (clusterName: string) => {
    // Navigate to cluster details
    window.location.href = `/clusters/${clusterName}`;
  };
  
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Cluster Map</h2>
        <button
          onClick={toggleCollapsed}
          className="p-1 hover:bg-gray-200 rounded-md transition-colors"
          aria-label={isCollapsed ? 'Expand cluster map' : 'Collapse cluster map'}
        >
          {isCollapsed ? (
            <ChevronDown className="h-5 w-5 text-gray-500" />
          ) : (
            <ChevronUp className="h-5 w-5 text-gray-500" />
          )}
        </button>
      </div>
      {!isCollapsed && (
        <div className="relative h-80">
          <LeafletMap 
            clusters={clusterLocations} 
            onClusterClick={handleClusterClick}
          />
        </div>
      )}
    </div>
  );
}