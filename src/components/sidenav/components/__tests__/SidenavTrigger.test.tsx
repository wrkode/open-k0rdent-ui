import { render, screen } from '@/test/test-utils';
import { vi, type Mock } from 'vitest';
import { SidenavTrigger } from '../SidenavTrigger';
import { useSidenav } from '../sidenavContext';

vi.mock('../sidenavContext', () => ({
  useSidenav: vi.fn()
}));

describe('SidenavTrigger', () => {
  it('renders the button with the correct attributes', () => {
    (useSidenav as Mock).mockReturnValue({ toggleSidebar: vi.fn() });

    render(<SidenavTrigger />);

    const button = screen.getByRole('button', { name: /toggle sidebar/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('data-sidebar', 'trigger');
    expect(button).toHaveAttribute('data-slot', 'sidebar-trigger');
  });

  it('calls toggleSidebar when clicked', async () => {
    const toggleSidebarMock = vi.fn();
    (useSidenav as Mock).mockReturnValue({
      toggleSidebar: toggleSidebarMock
    });

    const { user } = render(<SidenavTrigger />);

    const button = screen.getByRole('button', { name: /toggle sidebar/i });
    await user.click(button);

    expect(toggleSidebarMock).toHaveBeenCalledTimes(1);
  });

  it('calls the onClick prop when provided', async () => {
    const onClickMock = vi.fn();
    const toggleSidebarMock = vi.fn();
    (useSidenav as Mock).mockReturnValue({
      toggleSidebar: toggleSidebarMock
    });

    const { user } = render(<SidenavTrigger onClick={onClickMock} />);

    const button = screen.getByRole('button', { name: /toggle sidebar/i });
    await user.click(button);

    expect(onClickMock).toHaveBeenCalledTimes(1);
    expect(toggleSidebarMock).toHaveBeenCalledTimes(1);
  });

  it('applies additional className when provided', () => {
    (useSidenav as Mock).mockReturnValue({ toggleSidebar: vi.fn() });

    render(<SidenavTrigger className="extra-class" />);

    const button = screen.getByRole('button', { name: /toggle sidebar/i });
    expect(button).toHaveClass('extra-class');
  });
});
