import { cn } from '@/lib/utils';

export const InlineMessage = ({
  message,
  type
}: {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}) => {
  const sharedClasses = 'rounded-lg p-4';
  const sharedHeadingClasses = 'font-semibold';

  if (type === 'success') {
    return (
      <div className={cn(sharedClasses, 'bg-green-50 border border-green-200')}>
        <h2 className={cn(sharedHeadingClasses, 'text-green-800')}>Success</h2>
        <p className={cn('text-green-600')}>{message}</p>
      </div>
    );
  }

  if (type === 'error') {
    return (
      <div className={cn(sharedClasses, 'bg-red-50 border border-red-200')}>
        <h2 className={cn(sharedHeadingClasses, 'text-red-800')}>Error</h2>
        <p className={cn('text-red-600')}>{message}</p>
      </div>
    );
  }

  if (type === 'warning') {
    return (
      <div
        className={cn(sharedClasses, 'bg-yellow-50 border border-yellow-200')}
      >
        <h2 className={cn(sharedHeadingClasses, 'text-yellow-800')}>Warning</h2>
        <p className={cn('text-yellow-600')}>{message}</p>
      </div>
    );
  }

  return (
    <div className={cn(sharedClasses, 'bg-blue-50 border border-blue-200')}>
      <h2 className={cn(sharedHeadingClasses, 'text-blue-800')}>Info</h2>
      <p className={cn('text-blue-600')}>{message}</p>
    </div>
  );
};
