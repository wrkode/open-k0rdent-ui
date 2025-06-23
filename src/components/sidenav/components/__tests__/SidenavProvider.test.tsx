import { render, screen } from '@/test/test-utils';
import { useState } from 'react';
import { vi } from 'vitest';
import { SidenavCore } from '../SidenavCore';
import { SidenavProvider } from '../SidenavProvider';
import { SidenavContext } from '../sidenavContext';

const TestSidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <SidenavProvider isSidebarOpen={isOpen} setIsSidebarOpen={setIsOpen}>
      <SidenavCore data-testid="sidebar-core">
        <div>Test Content</div>
      </SidenavCore>
    </SidenavProvider>
  );
};

describe('SidenavProvider', () => {
  it('renders children correctly', () => {
    const { getByText } = render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <div>Test Child</div>
      </SidenavProvider>
    );
    expect(getByText('Test Child')).toBeInTheDocument();
  });

  it('calls setIsSidebarOpen when keyboard shortcut is pressed', async () => {
    const setIsSidebarOpen = vi.fn();
    const { user } = render(
      <SidenavProvider
        isSidebarOpen={false}
        setIsSidebarOpen={setIsSidebarOpen}
      >
        <div>Test Child</div>
      </SidenavProvider>
    );

    await user.keyboard('{Control>}{b}{/Control}');
    expect(setIsSidebarOpen).toHaveBeenCalledWith(true);
  });

  it('provides correct context values', () => {
    let contextValue;
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavContext.Consumer>
          {(value) => {
            contextValue = value;
            return null;
          }}
        </SidenavContext.Consumer>
      </SidenavProvider>
    );

    expect(contextValue).toMatchObject({
      state: 'expanded',
      open: true,
      setOpen: expect.any(Function),
      toggleSidebar: expect.any(Function)
    });
  });

  it('applies custom className', () => {
    const { container } = render(
      <SidenavProvider
        isSidebarOpen={true}
        setIsSidebarOpen={() => {}}
        className="custom-class"
      >
        <div>Test Child</div>
      </SidenavProvider>
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('applies custom styles', () => {
    const customStyle = { '--custom-width': '20rem' } as Record<string, string>;
    const { container } = render(
      <SidenavProvider
        isSidebarOpen={true}
        setIsSidebarOpen={() => {}}
        style={customStyle}
      >
        <div>Test Child</div>
      </SidenavProvider>
    );
    expect(container.firstChild).toHaveStyle(customStyle);
  });

  it('toggles sidebar state when keyboard shortcut is pressed', async () => {
    const { user } = render(<TestSidebar />);
    const core = screen.getByTestId('sidebar-core');

    expect(core.parentElement).toHaveAttribute('data-state', 'expanded');

    await user.keyboard('{Control>}{b}{/Control}');
    expect(core.parentElement).toHaveAttribute('data-state', 'collapsed');

    await user.keyboard('{Control>}{b}{/Control}');
    expect(core.parentElement).toHaveAttribute('data-state', 'expanded');
  });
});
