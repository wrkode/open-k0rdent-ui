import { render, screen } from '@/test/test-utils';
import { SidenavSeparator } from '../SidenavSeparator';

it('renders correctly with default props', () => {
  render(<SidenavSeparator data-testid="separator" />);
  expect(screen.getByTestId('separator')).toHaveAttribute(
    'data-slot',
    'sidebar-separator'
  );
  expect(screen.getByTestId('separator')).toHaveAttribute(
    'data-sidebar',
    'separator'
  );
  expect(screen.getByTestId('separator')).toHaveClass(
    'bg-muted-foreground mx-1 w-auto'
  );
});

it('applies additional className', () => {
  render(<SidenavSeparator className="custom-class" data-testid="separator" />);
  expect(screen.getByTestId('separator')).toHaveClass('custom-class');
});

it('passes additional props to the Separator component', () => {
  render(<SidenavSeparator id="test-id" data-testid="separator" />);
  expect(screen.getByTestId('separator')).toHaveAttribute('id', 'test-id');
});
