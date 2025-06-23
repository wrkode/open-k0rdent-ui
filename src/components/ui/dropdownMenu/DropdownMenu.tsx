import { cn } from '@/lib/utils';
import { ExternalLinkIcon } from 'lucide-react';
import { DropdownMenuContent } from './components/DropdownMenuContent';
import { DropdownMenuCore } from './components/DropdownMenuCore';
import { DropdownMenuItem } from './components/DropdownMenuItem';
import { DropdownMenuTrigger } from './components/DropdownMenuTrigger';

export type DropdownItemType = {
  name?: string;
  link?: string;
  type?: 'internal' | 'external' | 'text';
  onClick?: () => void;
};

export type DropdownMenuProps = {
  dropdownItems?: DropdownItemType[];
  dropdownTriggerElement?: React.ReactNode;
};

export const DropdownMenu = ({
  dropdownItems = [],
  dropdownTriggerElement
}: DropdownMenuProps) => {
  const renderMenuItem = (item: DropdownItemType, index: number) => {
    const key = item.name ?? `dropdown-item-${index}`;

    if (item.type === 'text') {
      return (
        <DropdownMenuItem
          key={key}
          className={cn(
            'hover:bg-transparent focus:bg-transparent cursor-default'
          )}
        >
          <span className="text-sm text-muted-foreground">{item.name}</span>
        </DropdownMenuItem>
      );
    }

    const href = item.link || '#';
    const isExternal = item.type === 'external';

    return (
      <DropdownMenuItem key={key}>
        {item.onClick ? (
          <button onClick={item.onClick}>{item.name}</button>
        ) : (
          <a
            href={href}
            {...(isExternal && {
              target: '_blank',
              rel: 'noopener noreferrer'
            })}
          >
            <span className="flex items-center gap-2 justify-between flex-1">
              {isExternal && <ExternalLinkIcon className="w-4 h-4" />}
              <span>{item.name}</span>
            </span>
          </a>
        )}
      </DropdownMenuItem>
    );
  };

  return (
    <DropdownMenuCore>
      <DropdownMenuTrigger asChild>
        {dropdownTriggerElement}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="right"
        align="end"
        className={cn('w-[--radix-popper-anchor-width]')}
      >
        {dropdownItems.map(renderMenuItem)}
      </DropdownMenuContent>
    </DropdownMenuCore>
  );
};
