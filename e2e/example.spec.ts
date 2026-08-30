import { test, expect } from '@playwright/test';

test('homepage loads and displays key sections', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('h1')).toBeVisible();
  await expect(page.getByText('IKSS')).toBeVisible();
});

test('navigation works', async ({ page }) => {
  await page.goto('/');

  await page.click('a[href="/about"]');
  await expect(page).toHaveURL('/about');

  await page.click('a[href="/activities"]');
  await expect(page).toHaveURL('/activities');
});

test('about page renders correctly', async ({ page }) => {
  await page.goto('/about');

  await expect(page.locator('h1')).toContainText('About');
  await expect(page.getByText('IKSS')).toBeVisible();
});

test('activities page renders correctly', async ({ page }) => {
  await page.goto('/activities');

  await expect(page.locator('h1')).toContainText('Activities');
});
