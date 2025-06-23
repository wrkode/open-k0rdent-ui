import { render, screen } from '@/test/test-utils';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { expect, it } from 'vitest';
import { DropdownMenuItem } from '../DropdownMenuItem';

it('renders item content', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuPrimitive.Content>
        <DropdownMenuItem>Item Label</DropdownMenuItem>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Root>
  );

  expect(screen.getByText('Item Label')).toBeInTheDocument();
});

it('includes default styling classes', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuPrimitive.Content>
        <DropdownMenuItem>Styled</DropdownMenuItem>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Root>
  );

  const item = screen.getByText('Styled');
  expect(item.className).toMatch(/cursor-default/);
  expect(item.className).toMatch(/focus:bg-accent/);
  expect(item.className).toMatch(/text-sm/);
});

it('applies `inset` class when inset=true', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuPrimitive.Content>
        <DropdownMenuItem inset>Indented</DropdownMenuItem>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Root>
  );

  expect(screen.getByText('Indented').className).toContain('pl-8');
});

it('merges custom className', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuPrimitive.Content>
        <DropdownMenuItem className="custom-style">Custom</DropdownMenuItem>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Root>
  );

  expect(screen.getByText('Custom').className).toContain('custom-style');
});
