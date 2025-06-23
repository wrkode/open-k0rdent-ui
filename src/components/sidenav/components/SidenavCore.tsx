import { cn } from '@/lib/utils';
import { useSidenav } from './sidenavContext';

export const SidenavCore = ({
  collapsible = 'offcanvas',
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & {
  side?: 'left' | 'right';
  variant?: 'sidebar' | 'floating' | 'inset';
  collapsible?: 'offcanvas' | 'icon' | 'none';
}) => {
  const { state } = useSidenav();

  if (collapsible === 'none') {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          'bg-gray-100 dark:bg-gray-800 flex h-full w-(--sidebar-width) flex-col',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative',
        'group peer text-sidebar-foreground hidden md:block',
        'shadow-[4px_0_12px_-2px_rgba(0,0,0,0.3)]',
        'border-r border-gray-200 dark:border-gray-700'
      )}
      data-state={state}
      data-collapsible={state === 'collapsed' ? collapsible : ''}
      data-slot="sidebar"
    >
      {/* This is what handles the sidebar gap on desktop */}
      <div
        className={cn(
          'relative h-[calc(100vh-var(--header-height))] w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear',
          'group-data-[collapsible=offcanvas]:w-0',
          'group-data-[side=right]:rotate-180',
          'group-data-[collapsible=icon]:w-(--sidebar-width-icon)'
        )}
      />
      <div
        className={cn(
          'fixed top-[var(--header-height)] left-0 bottom-0 z-10 hidden h-[calc(100vh-var(--header-height))] w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex',
          'group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]',
          'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
          className
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          className={cn(
            'bg-gray-100 dark:bg-gray-800 group-data-[variant=floating]:border-sidebar-border',
            'flex h-full w-full flex-col',
            'group-data-[variant=floating]:rounded-lg',
            'group-data-[variant=floating]:border',
            'group-data-[variant=floating]:shadow-sm'
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
