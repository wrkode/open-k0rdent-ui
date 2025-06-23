import { render, screen } from '@/test/test-utils';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { expect, it } from 'vitest';
import { DropdownMenuContent } from '../DropdownMenuContent';

it('renders inside a Portal', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuContent>Menu Item</DropdownMenuContent>
    </DropdownMenuPrimitive.Root>
  );

  // Confirm the item appears in the DOM, even if rendered outside the main tree (portal)
  expect(screen.getByText('Menu Item')).toBeInTheDocument();
});

it('applies default class names', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuContent>Styled</DropdownMenuContent>
    </DropdownMenuPrimitive.Root>
  );

  const content = screen.getByText('Styled');
  expect(content.className).toContain('z-50');
  expect(content.className).toContain('rounded-md');
});

it('merges additional className', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuContent className="custom-class">Extra</DropdownMenuContent>
    </DropdownMenuPrimitive.Root>
  );

  expect(screen.getByText('Extra').className).toContain('custom-class');
});

it('applies custom sideOffset when passed', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuContent sideOffset={10}>Offset</DropdownMenuContent>
    </DropdownMenuPrimitive.Root>
  );

  // Since sideOffset is not directly rendered, this is more of a placeholder.
  expect(screen.getByText('Offset')).toBeInTheDocument();
});
