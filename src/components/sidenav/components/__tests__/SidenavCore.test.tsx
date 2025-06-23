import { render, screen } from '@/test/test-utils';
import { describe, expect, it } from 'vitest';
import { SidenavCore } from '../SidenavCore';
import { SidenavProvider } from '../SidenavProvider';

describe('SidenavCore', () => {
  const defaultProps = {
    children: <div>Test Content</div>
  };

  it('render sidenavCore', () => {
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavCore {...defaultProps} data-testid="sidebar-core" />
      </SidenavProvider>
    );

    expect(screen.getByTestId('sidebar-core')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const customClass = 'custom-class';
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavCore
          {...defaultProps}
          className={customClass}
          data-testid="sidebar-core"
        />
      </SidenavProvider>
    );

    expect(screen.getByTestId('sidebar-core')).toHaveClass(customClass);
  });

  it('renders children correctly', () => {
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavCore {...defaultProps}>
          <div data-testid="test-child">Test Child</div>
        </SidenavCore>
      </SidenavProvider>
    );

    expect(screen.getByTestId('test-child')).toBeInTheDocument();
    expect(screen.getByText('Test Child')).toBeInTheDocument();
  });
});
