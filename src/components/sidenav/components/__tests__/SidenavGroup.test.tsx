import { render, screen } from '@/test/test-utils';
import { vi } from 'vitest';
import { SidenavGroup } from '../SidenavGroup';

describe('SidenavGroup', () => {
  it('renders without crashing', () => {
    const { container } = render(<SidenavGroup />);
    expect(container).toBeInTheDocument();
  });

  it('applies default classes', () => {
    render(<SidenavGroup data-testid="sidenav-group" />);
    expect(screen.getByTestId('sidenav-group')).toHaveClass(
      'relative flex w-full min-w-0 flex-col p-2'
    );
  });

  it('applies additional className', () => {
    render(
      <SidenavGroup className="custom-class" data-testid="sidenav-group" />
    );
    expect(screen.getByTestId('sidenav-group')).toHaveClass('custom-class');
  });

  it('spreads additional props to the root element', async () => {
    const handleClick = vi.fn();
    const { user } = render(
      <SidenavGroup onClick={handleClick} data-testid="sidenav-group" />
    );
    await user.click(screen.getByTestId('sidenav-group'));
    expect(handleClick).toHaveBeenCalled();
  });

  it('renders children correctly', () => {
    render(
      <SidenavGroup>
        <span>Child Element</span>
      </SidenavGroup>
    );
    expect(screen.getByText('Child Element')).toBeInTheDocument();
  });
});
