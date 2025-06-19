import { expect, test } from './fixtures/AuthenticatedPage';

test.describe('Addons Catalog', () => {
  test.beforeEach(async ({ authenticatedPage: page }) => {
    // Navigate to addons page
    await page.goto('/addons');
  });

  test('should display addons page with all elements', async ({
    authenticatedPage: page
  }) => {
    await expect(
      page.getByRole('heading', { name: 'Addons Catalog' })
    ).toBeVisible();
  });
});
