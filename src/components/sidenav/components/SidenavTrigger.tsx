import { cn } from '@/lib/utils';
import { ChevronLeftCircleIcon, ChevronRightCircleIcon } from 'lucide-react';
import { useSidenav } from './sidenavContext';

export const SidenavTrigger = ({
  className,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const { toggleSidebar, state } = useSidenav();

  return (
    <div className="w-0">
      <button
        data-sidebar="trigger"
        data-slot="sidebar-trigger"
        className={cn(
          'cursor-pointer relative -left-3 top-5 z-10 bg-gray-100 dark:bg-gray-800 w-6 h-6 p-0 rounded-full flex items-center justify-center',
          className
        )}
        onClick={(event) => {
          onClick?.(event);
          toggleSidebar();
        }}
        {...props}
      >
        {state === 'collapsed' ? (
          <ChevronRightCircleIcon className="transition-transform duration-200 h-5 w-5 text-gray-800 dark:text-gray-200" />
        ) : (
          <ChevronLeftCircleIcon className="transition-transform duration-200 h-5 w-5 text-gray-800 dark:text-gray-100" />
        )}
        <span className="sr-only">Toggle Sidebar</span>
      </button>
    </div>
  );
};
