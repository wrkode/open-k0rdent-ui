import { createContext, useContext } from 'react';

export type SidebarContext = {
  state: 'expanded' | 'collapsed';
  open: boolean;
  setOpen: (open: boolean) => void;
  toggleSidebar: () => void;
};

export const SidenavContext = createContext<SidebarContext | null>(null);

export const useSidenav = () => {
  const context = useContext(SidenavContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }

  return context;
};
