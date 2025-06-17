import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

function customRender(ui: React.ReactElement, options = {}) {
  return {
    user: userEvent.setup(),
    ...render(ui, {
      // wrap provider(s) if needed
      wrapper: ({ children }) => children,
      ...options
    })
  };
}
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
// override render method
export { customRender as render };

// !!! Add more custom renders if needed while expanding the project
