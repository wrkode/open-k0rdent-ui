import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export const SidenavSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) => {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn('bg-muted-foreground mx-1 w-auto', className)}
      {...props}
    />
  );
};
