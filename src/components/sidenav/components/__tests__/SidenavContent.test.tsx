import { render, screen } from '@/test/test-utils';
import { SidenavContent } from '../SidenavContent';

it('renders correctly with default props', () => {
  render(<SidenavContent data-testid="sidebar-content" />);
  const div = screen.queryByTestId('sidebar-content');
  expect(div).toBeInTheDocument();
  expect(div).toHaveAttribute('data-slot', 'sidebar-content');
  expect(div).toHaveAttribute('data-sidebar', 'content');
  expect(div).toHaveClass(
    'flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden'
  );
});

it('applies additional className', () => {
  render(
    <SidenavContent className="custom-class" data-testid="sidebar-content" />
  );
  expect(screen.queryByTestId('sidebar-content')).toHaveClass('custom-class');
});

it('passes additional props to the div', () => {
  render(<SidenavContent data-testid="sidebar-content" id="test-id" />);
  expect(screen.queryByTestId('sidebar-content')).toHaveAttribute(
    'id',
    'test-id'
  );
});
