'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/marker-icon-2x.png',
  iconUrl: '/leaflet/marker-icon.png',
  shadowUrl: '/leaflet/marker-shadow.png',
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
  clusters: ClusterLocation[];
  onClusterClick: (clusterName: string) => void;
}

// Component to control map view when clusters change
const MapController: React.FC<{ clusters: ClusterLocation[] }> = ({ clusters }) => {
  const map = useMap();

  useEffect(() => {
    if (clusters.length === 0) return;

    if (clusters.length === 1) {
      // Single cluster - center on it
      map.setView([clusters[0].coords.lat, clusters[0].coords.lng], 5);
    } else {
      // Multiple clusters - fit bounds to show all
      const bounds = L.latLngBounds(clusters.map(c => [c.coords.lat, c.coords.lng]));
      map.fitBounds(bounds, { 
        padding: [20, 20], 
        maxZoom: 6,
        animate: true,
        duration: 1
      });
    }
  }, [clusters, map]);

  return null;
};

// Custom icons for different cluster states
const createCustomIcon = (status: 'Ready' | 'Pending' | 'Error') => {
  const color = status === 'Ready' ? '#10B981' : status === 'Pending' ? '#F59E0B' : '#EF4444';
  
  return L.divIcon({
    html: `
      <div style="
        width: 20px; 
        height: 20px; 
        background-color: ${color}; 
        border: 3px solid white; 
        border-radius: 50%; 
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        position: relative;
      ">
        <div style="
          position: absolute;
          top: -5px;
          left: -5px;
          width: 30px;
          height: 30px;
          background-color: ${color};
          border-radius: 50%;
          opacity: 0.3;
          animation: ping 3s cubic-bezier(0, 0, 0.2, 1) infinite;
        "></div>
      </div>
      <style>
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
      </style>
    `,
    className: 'custom-cluster-marker',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

const LeafletMap: React.FC<Props> = ({ clusters, onClusterClick }) => {
  const [hoveredCluster, setHoveredCluster] = useState<string | null>(null);

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={[50, 10]} // Default center in Europe
        zoom={3}
        maxZoom={6}
        minZoom={2}
        style={{ height: '100%', width: '100%' }}
        className="rounded-b-lg"
        zoomControl={true}
        scrollWheelZoom={true}
        attributionControl={false}
      >
        {/* Component that handles dynamic centering */}
        <MapController clusters={clusters} />
        
        {/* Clean minimal world map tile layer */}
        <TileLayer
          attribution=''
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          maxZoom={6}
          className="map-tiles"
        />
        
        {/* Cluster markers */}
        {clusters.map((cluster, index) => (
          <Marker
            key={index}
            position={[cluster.coords.lat, cluster.coords.lng]}
            icon={createCustomIcon(cluster.status)}
            eventHandlers={{
              click: () => onClusterClick(cluster.name),
              mouseover: () => setHoveredCluster(cluster.name),
              mouseout: () => setHoveredCluster(null),
            }}
          />
        ))}
      </MapContainer>
      
      {/* Hover tooltip */}
      {hoveredCluster && (
        <div className="absolute top-4 left-4 bg-gray-900 text-white px-3 py-2 rounded-lg shadow-lg text-sm font-medium z-[1000] pointer-events-none">
          {hoveredCluster}
        </div>
      )}
      
      {/* Custom styles */}
      <style jsx global>{`
        .leaflet-container {
          background: #f8fafc;
        }
        
        /* Hide attribution completely */
        .leaflet-control-attribution {
          display: none !important;
        }
        
        .leaflet-bottom.leaflet-right {
          display: none !important;
        }
        
        .leaflet-control-zoom {
          border: none !important;
          border-radius: 8px !important;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1) !important;
        }
        
        .leaflet-control-zoom-in,
        .leaflet-control-zoom-out {
          background: white !important;
          border: none !important;
          color: #374151 !important;
          font-size: 18px !important;
          line-height: 26px !important;
          width: 30px !important;
          height: 30px !important;
        }
        
        .leaflet-control-zoom-in:hover,
        .leaflet-control-zoom-out:hover {
          background: #f3f4f6 !important;
          color: #111827 !important;
        }
        
        .leaflet-popup-content-wrapper {
          border-radius: 8px !important;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
        }
        
        .leaflet-popup-tip {
          background: white !important;
        }
        
        .custom-cluster-marker {
          background: transparent !important;
          border: none !important;
        }
        
        /* Tile layer styling for a cleaner look */
        .leaflet-tile {
          filter: contrast(1.1) brightness(1.05) saturate(0.8);
        }
      `}</style>
    </div>
  );
};

export default LeafletMap; 