import { MapPin } from 'lucide-react';

export default function Loading() {
  return (
    <div className="p-6 animate-pulse">
      {/* Header with system status */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 w-40 bg-gray-200 rounded mb-2" />
          </div>
          <div className="flex items-center gap-4">
            <div className="h-4 w-32 bg-gray-200 rounded" />
            <div className="h-6 w-32 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
      {/* Cluster Map Section */}
      <div className="mb-6">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="h-6 w-56 bg-gray-200 rounded" />
          </div>
          <div className="p-6 h-80 bg-gray-50 flex flex-col items-center justify-center text-center">
            <MapPin className="h-32 w-32 text-gray-200 mb-4" />
          </div>
        </div>
      </div>
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-lg shadow p-4 flex flex-col gap-4"
          >
            <div className="h-6 w-32 bg-gray-200 rounded mb-2" />
            <div className="flex gap-2 justify-between">
              <div className="h-8 w-12 bg-gray-200 rounded" />
              <div className="h-8 w-12 bg-gray-200 rounded" />
              <div className="h-8 w-12 bg-gray-200 rounded" />
            </div>
            <div className="h-3 w-full bg-gray-100 rounded-full mt-4" />
            <div className="h-3 w-24 bg-gray-100 rounded-full mt-1 mx-auto" />
            <div className="h-8 w-32 bg-gray-100 rounded mt-4 mx-auto" />
          </div>
        ))}
      </div>
      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <div className="h-6 w-40 bg-gray-200 rounded mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-24 bg-gray-100 rounded-lg flex flex-col items-center justify-center"
            >
              <div className="h-8 w-8 bg-gray-200 rounded mb-2" />
              <div className="h-4 w-20 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
      </div>
      {/* Latest Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Clusters Skeleton */}
        <div className="bg-white rounded-lg shadow p-6 flex flex-col gap-4">
          <div className="h-6 w-40 bg-gray-200 rounded mb-4" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 mb-2">
              <div className="h-8 w-8 bg-gray-200 rounded-full" />
              <div className="flex-1">
                <div className="h-4 w-32 bg-gray-200 rounded mb-1" />
                <div className="h-3 w-24 bg-gray-100 rounded" />
              </div>
              <div className="h-4 w-16 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
        {/* System Info Skeleton */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <div className="h-6 w-40 bg-gray-200 rounded" />
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-8 w-32 bg-gray-200 rounded" />
              ))}
            </div>
            <div className="flex gap-4 mt-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-8 w-24 bg-gray-100 rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
