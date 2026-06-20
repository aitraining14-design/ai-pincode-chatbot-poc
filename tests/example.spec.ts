import { expect, test } from '@playwright/test';

// Unauthenticated visitors should be redirected to the login gate.
test('redirects to login when not authenticated', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page).toHaveURL(/\/login$/);
});

test('login screen renders the password gate', async ({ page }) => {
  await page.goto('http://localhost:3000/login');

  await expect(page.getByRole('heading', { name: 'AI Knowledge Assistant' })).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
});

test('app has the IIIT title', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  await expect(page).toHaveTitle(/IIIT Naya Raipur/);
});
