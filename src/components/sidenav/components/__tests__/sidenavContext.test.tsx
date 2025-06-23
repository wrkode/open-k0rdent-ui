import { renderHook } from '@testing-library/react';
import React from 'react';
import { vi } from 'vitest';
import {
  SidenavContext,
  useSidenav,
  type SidebarContext
} from '../sidenavContext';

describe('useSidenav', () => {
  const mockContext: SidebarContext = {
    state: 'expanded',
    open: true,
    setOpen: vi.fn(),
    toggleSidebar: vi.fn()
  };

  it('returns context when used within provider', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SidenavContext.Provider value={mockContext}>
        {children}
      </SidenavContext.Provider>
    );

    const { result } = renderHook(() => useSidenav(), { wrapper });

    expect(result.current).toEqual(mockContext);
  });

  it('throws an error when used outside provider', () => {
    const renderOutsideProvider = () => renderHook(() => useSidenav());

    expect(renderOutsideProvider).toThrow(
      new Error('useSidebar must be used within a SidebarProvider.')
    );
  });
});
