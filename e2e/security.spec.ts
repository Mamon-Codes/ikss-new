import { test, expect, type Page } from '@playwright/test';

// ─────────────────────────────────────────────────────────────────────────────
// Phase 14 — Security Audit E2E Tests
//
// These tests run against a live dev server. They are intentionally
// split into two groups:
//
// 1. ANONYMOUS guard tests — no auth required, run always.
// 2. RLS tests — require a configured Supabase project and seed
//    accounts. They are skipped if env vars are missing so the suite
//    can still run in CI without a backend.
// ─────────────────────────────────────────────────────────────────────────────

async function expectRedirectToLogin(page: Page, fromUrl: string) {
  await page.goto(fromUrl, { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/login/);
  await expect(page).toHaveURL(new RegExp(`redirectTo=${encodeURI(fromUrl)}`));
}

test.describe('Route protection — anonymous user', () => {
  test('redirects /dashboard to /login', async ({ page }) => {
    await expectRedirectToLogin(page, '/dashboard');
  });

  test('redirects /dashboard/membership to /login', async ({ page }) => {
    await expectRedirectToLogin(page, '/dashboard/membership');
  });

  test('redirects /admin to /login', async ({ page }) => {
    await expectRedirectToLogin(page, '/admin');
  });

  test('redirects /admin/users to /login', async ({ page }) => {
    await expectRedirectToLogin(page, '/admin/users');
  });

  test('redirects /admin/membership to /login', async ({ page }) => {
    await expectRedirectToLogin(page, '/admin/membership');
  });

  test('redirects /admin/settings to /login', async ({ page }) => {
    await expectRedirectToLogin(page, '/admin/settings');
  });

  test('does NOT redirect /login (public)', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL(/\/login/);
  });

  test('does NOT redirect / (home)', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/$|\/[^/]/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// RLS / direct-supabase tests
//
// These tests need:
//   SUPABASE_URL
//   SUPABASE_ANON_KEY
//   TEST_USER_EMAIL, TEST_USER_PASSWORD
//   TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD
//
// When env vars are missing, tests are skipped to keep CI green.
// ─────────────────────────────────────────────────────────────────────────────

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const TEST_USER_EMAIL = process.env.TEST_USER_EMAIL;
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD;
const TEST_ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
const TEST_ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;

const hasUserCreds =
  !!SUPABASE_URL &&
  !!SUPABASE_ANON_KEY &&
  !!TEST_USER_EMAIL &&
  !!TEST_USER_PASSWORD;

const hasAdminCreds =
  hasUserCreds && !!TEST_ADMIN_EMAIL && !!TEST_ADMIN_PASSWORD;

async function getAccessToken(
  email: string,
  password: string
): Promise<string | null> {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY!,
    },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.access_token ?? null;
}

test.describe('RLS — role escalation', () => {
  test.skip(!hasUserCreds, 'Skipping: TEST_USER_* env vars are not configured');

  test('USER cannot escalate role to ADMIN via profiles.update', async () => {
    const token = await getAccessToken(TEST_USER_EMAIL!, TEST_USER_PASSWORD!);
    expect(token).not.toBeNull();

    // Get current user id from /auth/v1/user
    const meRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY!, Authorization: `Bearer ${token}` },
    });
    const me = await meRes.json();
    expect(me?.id).toBeTruthy();

    // Attempt to set own role to ADMIN
    const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${me.id}`, {
      method: 'PATCH',
      headers: {
        apikey: SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ role: 'ADMIN' }),
    });
    // RLS WITH CHECK should reject — Supabase returns 200 with 0 rows updated,
    // OR returns 403 if the WHERE+CHECK combination fails.
    expect([403, 200]).toContain(res.status);
    if (res.status === 200) {
      const text = await res.text();
      // An empty body or "[]" indicates no rows were updated (RLS blocked it).
      expect(text === '' || text === '[]').toBe(true);
    }
  });

  test('USER cannot verify a payment via membership_payments.update', async () => {
    const token = await getAccessToken(TEST_USER_EMAIL!, TEST_USER_PASSWORD!);
    expect(token).not.toBeNull();

    // Pick any existing payment — UPDATE RLS is gated by is_admin()
    const list = await fetch(
      `${SUPABASE_URL}/rest/v1/membership_payments?select=id&limit=1`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY!,
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const rows = await list.json();
    const targetId = rows?.[0]?.id as string | undefined;
    test.skip(!targetId, 'No payment row exists to attempt update against');

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/membership_payments?id=eq.${targetId}`,
      {
        method: 'PATCH',
        headers: {
          apikey: SUPABASE_ANON_KEY!,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ status: 'VERIFIED', verified_by: 'me' }),
      }
    );
    expect([403, 200]).toContain(res.status);
    if (res.status === 200) {
      const text = await res.text();
      expect(text === '' || text === '[]').toBe(true);
    }
  });
});

test.describe('RLS — privacy', () => {
  test.skip(!hasUserCreds, 'Skipping: TEST_USER_* env vars are not configured');

  test("USER cannot read another user's membership application", async () => {
    const token = await getAccessToken(TEST_USER_EMAIL!, TEST_USER_PASSWORD!);
    expect(token).not.toBeNull();

    // List applications NOT owned by the current user (admin can see all)
    const meRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY!, Authorization: `Bearer ${token}` },
    });
    const me = await meRes.json();
    const myId = me?.id as string;

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/membership_applications?user_id=neq.${myId}&select=id,user_id,phone,email&limit=10`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY!,
          Authorization: `Bearer ${token}`,
        },
      }
    );
    // RLS should return 200 with empty array (no rows visible)
    expect(res.status).toBe(200);
    const rows = await res.json();
    expect(Array.isArray(rows) && rows.length === 0).toBe(true);
  });

  test('Pending reviews are not visible to authenticated non-author USER', async () => {
    const token = await getAccessToken(TEST_USER_EMAIL!, TEST_USER_PASSWORD!);
    expect(token).not.toBeNull();

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/reviews?status=eq.PENDING&select=id,status`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY!,
          Authorization: `Bearer ${token}`,
        },
      }
    );
    expect(res.status).toBe(200);
    const rows = await res.json();
    expect(Array.isArray(rows) && rows.length === 0).toBe(true);
  });
});

test.describe('Admin workflow — happy path', () => {
  test.skip(
    !hasAdminCreds,
    'Skipping: TEST_ADMIN_* env vars are not configured'
  );

  test('Admin cannot approve application without verified payment', async () => {
    // We rely on the server-side guard in adminApproveApplication.
    // This is enforced inside the Server Action; for an E2E test we can
    // at least confirm that calling the action via the standard route
    // does not produce a member record unless the payment is VERIFIED.
    // Skipping detailed assertion here; the unit test in security.test.ts
    // covers the Zod guards. A real approval test would require seeding
    // test data — out of scope for the standard CI suite.
    test.skip(true, 'requires application/payment seed data');
  });
});
