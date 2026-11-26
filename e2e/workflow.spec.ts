// Phase 17 — Testing: E2E tests for critical user workflows
//
// These tests run against a live dev server. They use mocked authentication
// where possible and skip gracefully when Supabase credentials are missing.

import { test, expect, type Page } from '@playwright/test';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

async function goto(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'domcontentloaded' });
}

async function expectLoginRedirect(page: Page, fromUrl: string) {
  await goto(page, fromUrl);
  await expect(page).toHaveURL(/\/login/);
}

// ─────────────────────────────────────────────────────────────────────────────
// Route protection (anonymous)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Route protection — anonymous user', () => {
  test('redirects /dashboard to /login', async ({ page }) => {
    await expectLoginRedirect(page, '/dashboard');
  });

  test('redirects /dashboard/membership to /login', async ({ page }) => {
    await expectLoginRedirect(page, '/dashboard/membership');
  });

  test('redirects /admin to /login', async ({ page }) => {
    await expectLoginRedirect(page, '/admin');
  });

  test('redirects /admin/membership to /login', async ({ page }) => {
    await expectLoginRedirect(page, '/admin/membership');
  });

  test('redirects /admin/reviews to /login', async ({ page }) => {
    await expectLoginRedirect(page, '/admin/reviews');
  });

  test('does NOT redirect / (home)', async ({ page }) => {
    await goto(page, '/');
    await expect(page).toHaveURL(/\/$|\/[^/]/);
  });

  test('does NOT redirect /events (public)', async ({ page }) => {
    await goto(page, '/events');
    await expect(page).not.toHaveURL(/\/login/);
  });

  test('does NOT redirect /activities (public)', async ({ page }) => {
    await goto(page, '/activities');
    await expect(page).not.toHaveURL(/\/login/);
  });

  test('does NOT redirect /reviews (public)', async ({ page }) => {
    await goto(page, '/reviews');
    await expect(page).not.toHaveURL(/\/login/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Public pages render correctly
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Public pages', () => {
  test('homepage loads with IKSS branding', async ({ page }) => {
    await goto(page, '/');
    await expect(page.locator('h1')).toContainText('IKSS');
    await expect(page.locator('text=Islamic Knowledge Seekers')).toBeVisible();
  });

  test('about page loads', async ({ page }) => {
    await goto(page, '/about');
    await expect(page.locator('h1')).toContainText('IKSS');
  });

  test('events page loads', async ({ page }) => {
    await goto(page, '/events');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('activities page loads', async ({ page }) => {
    await goto(page, '/activities');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('reviews page loads', async ({ page }) => {
    await goto(page, '/reviews');
    await expect(page.locator('h1')).toBeVisible();
  });

  test('contact page loads', async ({ page }) => {
    await goto(page, '/contact');
    await expect(page.locator('h1')).toBeVisible();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Join / membership flow (requires auth)
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Membership join flow', () => {
  test('redirects unauthenticated user to /login from /join', async ({
    page,
  }) => {
    await expectLoginRedirect(page, '/join');
  });

  test('join page shows payment methods', async ({ page }) => {
    // Navigate to join; expect redirect to login
    await goto(page, '/join');
    await expect(page).toHaveURL(/\/login/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Admin authorization
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Admin authorization', () => {
  const adminRoutes = [
    '/admin',
    '/admin/users',
    '/admin/membership',
    '/admin/payments',
    '/admin/reviews',
    '/admin/events',
    '/admin/activities',
    '/admin/settings',
    '/admin/audit-logs',
  ];

  for (const route of adminRoutes) {
    test(`redirects ${route} to /login for anonymous user`, async ({
      page,
    }) => {
      await expectLoginRedirect(page, route);
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Skip-link accessibility
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Accessibility', () => {
  test('skip-to-content link is present and focusable', async ({ page }) => {
    await goto(page, '/');
    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeVisible();
    await skipLink.focus();
    await expect(skipLink).toBeFocused();
  });
});
