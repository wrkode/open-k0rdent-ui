import { render, screen } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { DropdownMenu, type DropdownItemType } from './DropdownMenu';

const dropdownItems: DropdownItemType[] = [
  { name: 'Text Item', type: 'text', link: '' },
  { name: 'Internal Link', type: 'internal', link: '/internal' },
  { name: 'External Link', type: 'external', link: 'https://external.com' }
];

it('renders trigger element', () => {
  render(<DropdownMenu dropdownTriggerElement={<button>Menu</button>} />);
  expect(screen.getByRole('button', { name: /menu/i })).toBeInTheDocument();
});

it('renders text-type item', async () => {
  render(
    <DropdownMenu
      dropdownItems={[dropdownItems[0]]}
      dropdownTriggerElement={<button>Menu</button>}
    />
  );

  // Open menu
  await userEvent.click(screen.getByRole('button', { name: /menu/i }));
  expect(screen.getByText('Text Item')).toBeInTheDocument();
});

it('renders internal link correctly', async () => {
  const { user } = render(
    <DropdownMenu
      dropdownItems={[dropdownItems[1]]}
      dropdownTriggerElement={<button>Menu</button>}
    />
  );

  await user.click(screen.getByRole('button', { name: /menu/i }));
  const link = screen.getByText('Internal Link');
  expect(link).toBeInTheDocument();
  expect(link.closest('a')).toHaveAttribute('href', '/internal');
  expect(link.closest('a')).not.toHaveAttribute('target');
});

it('renders external link with target and rel attributes', async () => {
  const { user } = render(
    <DropdownMenu
      dropdownItems={[dropdownItems[2]]}
      dropdownTriggerElement={<button>Menu</button>}
    />
  );

  await user.click(screen.getByRole('button', { name: /menu/i }));
  const link = screen.getByText('External Link');
  expect(link.closest('a')).toHaveAttribute('href', 'https://external.com');
  expect(link.closest('a')).toHaveAttribute('target', '_blank');
  expect(link.closest('a')).toHaveAttribute('rel', 'noopener noreferrer');
});

it('handles missing name or link gracefully', async () => {
  const { user } = render(
    <DropdownMenu
      dropdownItems={[{ type: 'internal' }]}
      dropdownTriggerElement={<button>Menu</button>}
    />
  );

  await user.click(screen.getByRole('button', { name: /menu/i }));
  // Should render a link with fallback
  expect(screen.getByRole('link')).toHaveAttribute('href', '#');
});
