import { render, screen } from '@/test/test-utils';
import { SidenavMenuItem } from '../SidenavMenuItem';

it('renders without crashing', () => {
  render(<SidenavMenuItem data-testid="menu-item" />);
  expect(screen.getByTestId('menu-item')).toBeInTheDocument();
});

it('applies the provided className', () => {
  render(<SidenavMenuItem className="custom-class" data-testid="menu-item" />);
  expect(screen.getByTestId('menu-item')).toHaveClass('custom-class');
});

it('spreads additional props onto the <li> element', () => {
  render(<SidenavMenuItem data-test="test-prop" data-testid="menu-item" />);
  expect(screen.getByTestId('menu-item')).toHaveAttribute(
    'data-test',
    'test-prop'
  );
});

it('has the default classes applied', () => {
  render(<SidenavMenuItem data-testid="menu-item" />);
  expect(screen.getByTestId('menu-item')).toHaveClass(
    'group/menu-item relative'
  );
});

it('renders children correctly', () => {
  const { getByText } = render(<SidenavMenuItem>Menu Item</SidenavMenuItem>);
  expect(getByText('Menu Item')).toBeInTheDocument();
});
