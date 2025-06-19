import { test as base, expect, Page } from '@playwright/test';

// Extend the test type to include authenticated page
export const test = base.extend<{
  authenticatedPage: Page;
}>({
  authenticatedPage: async ({ page }, use) => {
    // Navigate to login page
    await page.goto('/login');

    // Wait for login page to load
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();

    // Fill in credentials
    await page.getByLabel('Username').fill('admin');
    await page.getByLabel('Password').fill('password');

    // Click sign in button
    await page.getByRole('button', { name: 'Sign in' }).click();

    // Wait for redirect to dashboard
    await expect(page).toHaveURL('/');
    await expect(
      page.getByRole('heading', { name: 'Dashboard' })
    ).toBeVisible();

    // Use the authenticated page
    await use(page);
  }
});

export { expect } from '@playwright/test';
