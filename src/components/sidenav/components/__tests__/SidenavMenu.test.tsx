import { render } from '@/test/test-utils';
import { SidenavMenu } from '../SidenavMenu';

it('renders without crashing', () => {
  const { container } = render(<SidenavMenu />);
  expect(container).toBeInTheDocument();
});

it('applies default classes', () => {
  const { getByRole } = render(<SidenavMenu />);
  const ulElement = getByRole('list');
  expect(ulElement).toHaveClass('flex w-full min-w-0 flex-col gap-1');
});

it('applies additional className', () => {
  const { getByRole } = render(<SidenavMenu className="custom-class" />);
  const ulElement = getByRole('list');
  expect(ulElement).toHaveClass('custom-class');
});

it('spreads additional props', () => {
  const { getByRole } = render(<SidenavMenu data-test="test-prop" />);
  const ulElement = getByRole('list');
  expect(ulElement).toHaveAttribute('data-test', 'test-prop');
});

it('renders children correctly', () => {
  const { getByText } = render(
    <SidenavMenu>
      <li>Child Item</li>
    </SidenavMenu>
  );
  expect(getByText('Child Item')).toBeInTheDocument();
});
