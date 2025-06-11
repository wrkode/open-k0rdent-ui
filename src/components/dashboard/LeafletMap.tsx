'use client';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';

// Fix for default markers in Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/leaflet/marker-icon-2x.png',
  iconUrl: '/leaflet/marker-icon.png',
  shadowUrl: '/leaflet/marker-shadow.png'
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

interface ClusterGroup {
  coords: {
    lat: number;
    lng: number;
  };
  clusters: ClusterLocation[];
  region: string;
}

interface Props {
  clusters: ClusterLocation[];
}

// Component to control map view when clusters change
const MapController: React.FC<{ clusters: ClusterLocation[] }> = ({
  clusters
}) => {
  const map = useMap();

  useEffect(() => {
    if (clusters.length === 0) return;

    if (clusters.length === 1) {
      // Single cluster - center on it
      map.setView([clusters[0].coords.lat, clusters[0].coords.lng], 5);
    } else {
      // Multiple clusters - fit bounds to show all
      const bounds = L.latLngBounds(
        clusters.map((c) => [c.coords.lat, c.coords.lng])
      );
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
  const colorClass =
    status === 'Ready'
      ? 'status-ready'
      : status === 'Pending'
        ? 'status-pending'
        : 'status-error';

  return L.divIcon({
    html: `
      <div class="cluster-marker-container">
        <div class="cluster-marker-pulse ${colorClass}"></div>
        <div class="cluster-marker-dot ${colorClass}"></div>
      </div>
    `,
    className: `custom-cluster-marker ${colorClass}`,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });
};

// Custom icon for clustered markers (multiple clusters at same location)
const createClusteredIcon = (
  count: number,
  statuses: ('Ready' | 'Pending' | 'Error')[]
) => {
  // Determine the primary color based on status priority (Error > Pending > Ready)
  const hasError = statuses.includes('Error');
  const hasPending = statuses.includes('Pending');
  const colorClass = hasError
    ? 'status-error'
    : hasPending
      ? 'status-pending'
      : 'status-ready';

  return L.divIcon({
    html: `
      <div class="cluster-marker-container clustered">
        <div class="cluster-marker-pulse clustered ${colorClass}"></div>
        <div class="cluster-marker-dot clustered ${colorClass}">
          <span class="cluster-count">${count}</span>
        </div>
      </div>
    `,
    className: `custom-cluster-marker clustered ${colorClass}`,
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });
};

const LeafletMap: React.FC<Props> = ({ clusters }) => {
  const [hoveredCluster, setHoveredCluster] = useState<string | null>(null);
  const [hoveredClusters, setHoveredClusters] = useState<string[]>([]);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipOpacity, setTooltipOpacity] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [tileLoadError, setTileLoadError] = useState(false);
  const tooltipTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fadeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Group clusters by coordinates
  const groupClustersByLocation = (
    clusters: ClusterLocation[]
  ): ClusterGroup[] => {
    const groups = new Map<string, ClusterGroup>();

    clusters.forEach((cluster) => {
      const key = `${cluster.coords.lat},${cluster.coords.lng}`;

      if (groups.has(key)) {
        groups.get(key)!.clusters.push(cluster);
      } else {
        groups.set(key, {
          coords: cluster.coords,
          clusters: [cluster],
          region: cluster.region
        });
      }
    });

    return Array.from(groups.values());
  };

  const clusterGroups = groupClustersByLocation(clusters);

  // Handle tooltip visibility with smooth transitions
  const showTooltip = (cluster?: string, clusters?: string[]) => {
    // Clear any existing timeouts
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current);
    }
    if (fadeTimeoutRef.current) {
      clearTimeout(fadeTimeoutRef.current);
    }

    if (cluster) {
      setHoveredCluster(cluster);
      setHoveredClusters([cluster]);
    } else if (clusters) {
      setHoveredCluster(null);
      setHoveredClusters(clusters);
    }

    setTooltipVisible(true);

    // Fade in
    setTimeout(() => {
      setTooltipOpacity(1);
    }, 10);

    // Auto-hide tooltip after 3 seconds with fade out
    tooltipTimeoutRef.current = setTimeout(() => {
      fadeOutTooltip();
    }, 3000);
  };

  const fadeOutTooltip = () => {
    // Start fade out
    setTooltipOpacity(0);

    // Hide tooltip after fade transition completes
    fadeTimeoutRef.current = setTimeout(() => {
      setTooltipVisible(false);
      setHoveredCluster(null);
      setHoveredClusters([]);
    }, 300); // Match the CSS transition duration
  };

  const hideTooltip = () => {
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current);
    }
    if (fadeTimeoutRef.current) {
      clearTimeout(fadeTimeoutRef.current);
    }

    fadeOutTooltip();
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (tooltipTimeoutRef.current) {
        clearTimeout(tooltipTimeoutRef.current);
      }
      if (fadeTimeoutRef.current) {
        clearTimeout(fadeTimeoutRef.current);
      }
    };
  }, []);

  // Detect dark mode
  useEffect(() => {
    const checkDarkMode = () => {
      const isDark =
        document.documentElement.classList.contains('dark') ||
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      setIsDarkMode(isDark);
    };

    // Check initially
    checkDarkMode();

    // Watch for changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', checkDarkMode);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener('change', checkDarkMode);
    };
  }, []);

  // Dark tile options (multiple fallbacks)
  const getDarkTileUrl = () => {
    if (tileLoadError) {
      // Fallback to satellite imagery (naturally dark)
      return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    }
    // Primary: Esri Dark Gray Canvas (designed for dark themes)
    return 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
  };

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={[50, 10]} // Default center in Europe
        zoom={3}
        maxZoom={6}
        minZoom={3}
        style={{ height: '100%', width: '100%' }}
        className="rounded-b-lg"
        zoomControl={true}
        scrollWheelZoom={true}
        attributionControl={false}
      >
        {/* Component that handles dynamic centering */}
        <MapController clusters={clusters} />

        {/* Dynamic tile layer based on theme */}
        <TileLayer
          attribution="© Esri"
          url={
            isDarkMode
              ? getDarkTileUrl()
              : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
          }
          maxZoom={6}
          className="map-tiles"
          eventHandlers={{
            tileerror: () => {
              if (isDarkMode && !tileLoadError) {
                setTileLoadError(true);
              }
            }
          }}
        />

        {/* Cluster markers */}
        {clusterGroups.map((group, index) => {
          const isSingleCluster = group.clusters.length === 1;
          const cluster = group.clusters[0];

          if (isSingleCluster) {
            // Single cluster - hover only, no click
            return (
              <Marker
                key={`single-${index}`}
                position={[group.coords.lat, group.coords.lng]}
                icon={createCustomIcon(cluster.status)}
                eventHandlers={{
                  mouseover: () => {
                    showTooltip(cluster.name);
                  },
                  mouseout: () => {
                    hideTooltip();
                  }
                }}
              />
            );
          } else {
            // Multiple clusters - hover only, no click or popup
            const statuses = group.clusters.map((c) => c.status);
            return (
              <Marker
                key={`clustered-${index}`}
                position={[group.coords.lat, group.coords.lng]}
                icon={createClusteredIcon(group.clusters.length, statuses)}
                eventHandlers={{
                  mouseover: () => {
                    showTooltip(
                      undefined,
                      group.clusters.map((c) => c.name)
                    );
                  },
                  mouseout: () => {
                    hideTooltip();
                  }
                }}
              />
            );
          }
        })}
      </MapContainer>

      {/* Hover tooltip */}
      {tooltipVisible && (hoveredCluster || hoveredClusters.length > 0) && (
        <div
          className={`absolute top-4 right-4 px-3 py-2 rounded-lg shadow-lg text-sm font-medium z-[1000] pointer-events-none transition-opacity duration-300 ease-in-out ${
            isDarkMode
              ? 'bg-slate-700 text-slate-100 border border-slate-600'
              : 'bg-white text-black border border-gray-200'
          }`}
          style={{ opacity: tooltipOpacity }}
        >
          {hoveredCluster ? (
            <div>
              <div className="font-semibold text-xs text-gray-500 dark:text-gray-400 mb-1">
                CLUSTER
              </div>
              <div>{hoveredCluster}</div>
            </div>
          ) : (
            <div>
              <div className="font-semibold text-xs text-gray-500 dark:text-gray-400 mb-1">
                {hoveredClusters.length} CLUSTERS
              </div>
              <div className="space-y-1">
                {hoveredClusters.slice(0, 5).map((name, index) => (
                  <div key={index} className="text-sm">
                    {name}
                  </div>
                ))}
                {hoveredClusters.length > 5 && (
                  <div className="text-xs text-gray-400 italic">
                    +{hoveredClusters.length - 5} more
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Custom styles */}
      <style jsx global>{`
        .leaflet-container {
          background: ${isDarkMode ? '#0f172a' : '#f8fafc'};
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
          box-shadow: 0 4px 6px -1px
            rgba(0, 0, 0, ${isDarkMode ? '0.4' : '0.1'}) !important;
          overflow: hidden !important;
        }

        .leaflet-control-zoom-in,
        .leaflet-control-zoom-out {
          background: ${isDarkMode ? '#334155' : 'white'} !important;
          border: none !important;
          border-bottom: ${isDarkMode
            ? '1px solid #475569'
            : '1px solid #e5e7eb'} !important;
          color: ${isDarkMode ? '#f1f5f9' : '#374151'} !important;
          font-size: 18px !important;
          line-height: 26px !important;
          width: 32px !important;
          height: 32px !important;
        }

        .leaflet-control-zoom-out {
          border-bottom: none !important;
        }

        .leaflet-control-zoom-in:hover,
        .leaflet-control-zoom-out:hover {
          background: ${isDarkMode ? '#475569' : '#f3f4f6'} !important;
          color: ${isDarkMode ? '#ffffff' : '#111827'} !important;
        }

        .leaflet-popup-content-wrapper {
          border-radius: 8px !important;
          box-shadow: 0 10px 15px -3px
            rgba(0, 0, 0, ${isDarkMode ? '0.4' : '0.1'}) !important;
          background: ${isDarkMode ? '#334155' : 'white'} !important;
          color: ${isDarkMode ? '#f1f5f9' : '#111827'} !important;
        }

        .leaflet-popup-tip {
          background: ${isDarkMode ? '#334155' : 'white'} !important;
        }

        .custom-cluster-marker {
          background: transparent !important;
          border: none !important;
        }

        /* Cluster marker styles */
        .cluster-marker-container {
          position: relative;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cluster-marker-container.clustered {
          width: 32px;
          height: 32px;
        }

        .cluster-marker-pulse {
          position: absolute;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          opacity: 0.3;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          animation: cluster-ping 3s cubic-bezier(0, 0, 0.2, 1) infinite;
          pointer-events: none;
          will-change: transform, opacity;
        }

        .cluster-marker-pulse.clustered {
          width: 44px;
          height: 44px;
        }

        .cluster-marker-dot {
          position: relative;
          width: 20px;
          height: 20px;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cluster-marker-dot.clustered {
          width: 32px;
          height: 32px;
        }

        /* Status color classes */
        .status-ready .cluster-marker-pulse,
        .status-ready .cluster-marker-dot {
          background-color: #10b981;
        }

        .status-pending .cluster-marker-pulse,
        .status-pending .cluster-marker-dot {
          background-color: #f59e0b;
        }

        .status-error .cluster-marker-pulse,
        .status-error .cluster-marker-dot {
          background-color: #ef4444;
        }

        .cluster-count {
          font-size: 12px;
          font-weight: bold;
          color: white;
          line-height: 1;
        }

        @keyframes cluster-ping {
          0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0.3;
          }
          75%,
          100% {
            transform: translate(-50%, -50%) scale(2);
            opacity: 0;
          }
        }

        /* Ensure animation continues during hover */
        .custom-cluster-marker:hover .cluster-marker-pulse {
          animation: cluster-ping 3s cubic-bezier(0, 0, 0.2, 1) infinite;
        }

        /* Tile layer styling */
        .leaflet-tile {
          filter: ${isDarkMode
            ? 'none'
            : 'contrast(1.1) brightness(1.05) saturate(0.8)'};
          opacity: ${isDarkMode ? '1' : '1'} !important;
        }
      `}</style>
    </div>
  );
};

export default LeafletMap;
