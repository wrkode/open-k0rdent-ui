'use client';

export type SystemHealthStatus = 'healthy' | 'warning' | 'error' | 'checking';

export type SystemHealthIndicatorProps = {
  status: SystemHealthStatus;
  message: string;
};

export default function SystemHealthIndicator({
  status,
  message
}: SystemHealthIndicatorProps) {
  const getHealthStatusColor = (status: SystemHealthStatus) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      case 'checking':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="flex items-center">
      <span
        className={`h-3 w-3 rounded-full ${getHealthStatusColor(status)} mr-2`}
      ></span>
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}
