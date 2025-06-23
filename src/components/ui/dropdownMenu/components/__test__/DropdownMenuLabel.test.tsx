import { render, screen } from '@/test/test-utils';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { expect, it } from 'vitest';
import { DropdownMenuLabel } from '../DropdownMenuLabel';

it('renders label text', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuPrimitive.Content>
        <DropdownMenuLabel>Label text</DropdownMenuLabel>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Root>
  );

  expect(screen.getByText('Label text')).toBeInTheDocument();
});

it('applies default styling classes', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuPrimitive.Content>
        <DropdownMenuLabel>Label</DropdownMenuLabel>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Root>
  );

  const label = screen.getByText('Label');
  expect(label.className).toContain('px-2');
  expect(label.className).toContain('py-1.5');
  expect(label.className).toContain('text-sm');
  expect(label.className).toContain('font-semibold');
});

it('applies inset class when `inset` is true', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuPrimitive.Content>
        <DropdownMenuLabel inset>Indented</DropdownMenuLabel>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Root>
  );

  expect(screen.getByText('Indented').className).toContain('pl-8');
});

it('merges additional className', () => {
  render(
    <DropdownMenuPrimitive.Root open>
      <DropdownMenuPrimitive.Content>
        <DropdownMenuLabel className="custom-class">Custom</DropdownMenuLabel>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Root>
  );

  expect(screen.getByText('Custom').className).toContain('custom-class');
});
