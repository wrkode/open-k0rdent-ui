import { render, screen } from '@/test/test-utils';
import { SidenavGroupContent } from '../SidenavGroupContent';

it('renders correctly with default props', () => {
  render(<SidenavGroupContent data-testid="sidebar-group-content" />);
  const divElement = screen.getByTestId('sidebar-group-content');

  expect(divElement).toBeInTheDocument();
  expect(divElement).toHaveAttribute('data-slot', 'sidebar-group-content');
  expect(divElement).toHaveAttribute('data-sidebar', 'group-content');
  expect(divElement).toHaveClass('w-full text-sm');
});

it('applies additional className', () => {
  render(
    <SidenavGroupContent
      className="custom-class"
      data-testid="sidebar-group-content"
    />
  );

  expect(screen.getByTestId('sidebar-group-content')).toHaveClass(
    'w-full text-sm custom-class'
  );
});

it('passes additional props to the div element', () => {
  render(
    <SidenavGroupContent id="test-id" data-testid="sidebar-group-content" />
  );

  expect(screen.getByTestId('sidebar-group-content')).toHaveAttribute(
    'id',
    'test-id'
  );
});
