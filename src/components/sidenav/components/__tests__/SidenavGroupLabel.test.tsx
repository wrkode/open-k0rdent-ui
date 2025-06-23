import { render, screen } from '@/test/test-utils';
import { SidenavGroupLabel } from '../SidenavGroupLabel';

it('renders correctly with default props', () => {
  render(<SidenavGroupLabel data-testid="label">Test Label</SidenavGroupLabel>);
  expect(screen.getByTestId('label')).toHaveClass(
    'text-sidebar-foreground/70 ring-sidebar-ring flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium outline-hidden transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0'
  );
  expect(screen.getByTestId('label')).toHaveAttribute(
    'data-slot',
    'sidebar-group-label'
  );
  expect(screen.getByTestId('label')).toHaveAttribute(
    'data-sidebar',
    'group-label'
  );
});

it('renders as a custom component when asChild is true', () => {
  render(
    <SidenavGroupLabel asChild>
      <span>Custom Label</span>
    </SidenavGroupLabel>
  );
  expect(screen.getByText('Custom Label')).toBeInTheDocument();
});

it('applies additional className', () => {
  render(
    <SidenavGroupLabel className="custom-class" data-testid="label">
      Test Label
    </SidenavGroupLabel>
  );
  expect(screen.getByTestId('label')).toHaveClass('custom-class');
});

it('passes additional props to the component', () => {
  render(
    <SidenavGroupLabel id="test-id" aria-label="Test Label" data-testid="label">
      Test Label
    </SidenavGroupLabel>
  );
  expect(screen.getByTestId('label')).toHaveAttribute('id', 'test-id');
  expect(screen.getByTestId('label')).toHaveAttribute(
    'aria-label',
    'Test Label'
  );
});
