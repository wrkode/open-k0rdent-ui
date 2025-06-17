import { InlineMessage } from '@/components/InlineMessage';
import { render, screen } from '@/test/test-utils';

it('can display a success message', () => {
  render(<InlineMessage message="something went right" type="success" />);
  expect(screen.getByText('Success')).toBeInTheDocument();
  expect(screen.getByText('something went right')).toBeInTheDocument();
});
it('can display an error message', () => {
  render(<InlineMessage message="something went wrong" type="error" />);
  expect(screen.getByText('Error')).toBeInTheDocument();
  expect(screen.getByText('something went wrong')).toBeInTheDocument();
});
it('can display an info message', () => {
  render(<InlineMessage message="a note for you" type="info" />);
  expect(screen.getByText('Info')).toBeInTheDocument();
  expect(screen.getByText('a note for you')).toBeInTheDocument();
});
it('can display a warning message', () => {
  render(<InlineMessage message="something weird happened" type="warning" />);
  expect(screen.getByText('Warning')).toBeInTheDocument();
  expect(screen.getByText('something weird happened')).toBeInTheDocument();
});
