import { render, screen } from '@/test/test-utils';
import { vi } from 'vitest';
import { SidenavMenuButton } from '../SidenavMenuButton';
import { SidenavProvider } from '../SidenavProvider';

const defaultProps = {
  children: 'Test Button'
};

describe('SidenavMenuButton', () => {
  it('renders SidenavMenuButton', () => {
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavMenuButton {...defaultProps} />
      </SidenavProvider>
    );

    expect(
      screen.getByRole('button', { name: 'Test Button' })
    ).toBeInTheDocument();
  });

  it('renders with custom size', () => {
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavMenuButton {...defaultProps} size="lg" />
      </SidenavProvider>
    );

    const button = screen.getByRole('button', { name: 'Test Button' });
    expect(button).toHaveAttribute('data-size', 'lg');
  });

  it('renders as active', () => {
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavMenuButton {...defaultProps} isActive />
      </SidenavProvider>
    );

    const button = screen.getByRole('button', { name: 'Test Button' });
    expect(button).toHaveAttribute('data-active', 'true');
  });

  it('renders as child component', () => {
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavMenuButton asChild>
          <a href="#">Test Link</a>
        </SidenavMenuButton>
      </SidenavProvider>
    );

    const link = screen.getByRole('link', { name: 'Test Link' });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('data-slot', 'sidebar-menu-button');
  });

  it('applies custom className', () => {
    const customClass = 'custom-class';
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavMenuButton {...defaultProps} className={customClass} />
      </SidenavProvider>
    );

    const button = screen.getByRole('button', { name: 'Test Button' });
    expect(button).toHaveClass(customClass);
  });

  it('handles click events', async () => {
    const handleClick = vi.fn();
    const { user } = render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavMenuButton {...defaultProps} onClick={handleClick} />
      </SidenavProvider>
    );

    const button = screen.getByRole('button', { name: 'Test Button' });
    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders disabled state', () => {
    render(
      <SidenavProvider isSidebarOpen={true} setIsSidebarOpen={() => {}}>
        <SidenavMenuButton {...defaultProps} disabled />
      </SidenavProvider>
    );

    const button = screen.getByRole('button', { name: 'Test Button' });
    expect(button).toBeDisabled();
  });
});
