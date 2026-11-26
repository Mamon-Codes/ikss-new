// Phase 14 — Security unit tests
// Validates Zod schemas, rate-limiter behavior, and env schema constraints.

// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import {
  fullApplicationSchema,
  verifyPaymentSchema,
  rejectPaymentSchema,
  approveApplicationSchema,
  rejectApplicationSchema,
} from '@/lib/validations/membership';
import {
  createReviewSchema,
  moderateReviewSchema,
} from '@/lib/validations/review';
import {
  consume,
  _resetRateLimitForTests,
  RATE_LIMITS,
  getRequestIp,
} from '@/lib/rate-limit';

beforeEach(() => {
  _resetRateLimitForTests();
});

describe('Membership validation schema', () => {
  const baseValid = {
    full_name: 'Abdul Karim',
    department: 'Computer Science',
    registration_number: '2019830042',
    phone: '+8801712345678',
    email: 'abdul@example.com',
    skills: 'JavaScript, Python',
    learning_interests: 'AI, Web',
    why_join:
      'I want to learn and contribute to the IKSS community of knowledge seekers and help peers.',
    payment_method: 'BKASH',
    transaction_id: 'TXN12345',
    sender_phone: '01712345678',
    cash_received_by: '',
    cash_note: '',
  };

  it('accepts a well-formed BKASH application', () => {
    const r = fullApplicationSchema.safeParse(baseValid);
    expect(r.success).toBe(true);
  });

  it('rejects an invalid phone number', () => {
    const r = fullApplicationSchema.safeParse({
      ...baseValid,
      phone: '12345',
    });
    expect(r.success).toBe(false);
  });

  it('rejects BKASH application missing transaction_id', () => {
    const r = fullApplicationSchema.safeParse({
      ...baseValid,
      transaction_id: '',
    });
    expect(r.success).toBe(false);
  });

  it('rejects CASH application missing cash_received_by', () => {
    const r = fullApplicationSchema.safeParse({
      ...baseValid,
      payment_method: 'CASH',
      transaction_id: undefined,
      sender_phone: undefined,
      cash_received_by: '',
    });
    expect(r.success).toBe(false);
  });

  it('rejects why_join shorter than 20 characters', () => {
    const r = fullApplicationSchema.safeParse({
      ...baseValid,
      why_join: 'short',
    });
    expect(r.success).toBe(false);
  });

  it('rejects invalid email', () => {
    const r = fullApplicationSchema.safeParse({
      ...baseValid,
      email: 'not-an-email',
    });
    expect(r.success).toBe(false);
  });
});

describe('Admin payment/application schemas', () => {
  // Valid v4 UUIDs (Zod 4 enforces strict UUID format)
  const validPaymentId = '550e8400-e29b-41d4-a716-446655440000';
  const validApplicationId = '660e8400-e29b-41d4-a716-446655440000';

  it('verifyPaymentSchema requires UUID', () => {
    expect(
      verifyPaymentSchema.safeParse({ payment_id: 'not-uuid' }).success
    ).toBe(false);
    expect(
      verifyPaymentSchema.safeParse({ payment_id: validPaymentId }).success
    ).toBe(true);
  });

  it('rejectPaymentSchema requires non-empty reason', () => {
    expect(
      rejectPaymentSchema.safeParse({
        payment_id: validPaymentId,
        rejection_reason: '',
      }).success
    ).toBe(false);
  });

  it('approveApplicationSchema allows optional note', () => {
    expect(
      approveApplicationSchema.safeParse({
        application_id: validApplicationId,
      }).success
    ).toBe(true);
  });

  it('rejectApplicationSchema requires note', () => {
    expect(
      rejectApplicationSchema.safeParse({
        application_id: validApplicationId,
        admin_note: '',
      }).success
    ).toBe(false);
  });
});

describe('Review validation schema', () => {
  const validReviewId = '770e8400-e29b-41d4-a716-446655440000';

  it('accepts a valid review', () => {
    const r = createReviewSchema.safeParse({
      rating: 5,
      review_text: 'A wonderful society for seekers of knowledge and growth.',
    });
    expect(r.success).toBe(true);
  });

  it('rejects rating outside 1-5', () => {
    expect(
      createReviewSchema.safeParse({ rating: 7, review_text: 'a'.repeat(30) })
        .success
    ).toBe(false);
    expect(
      createReviewSchema.safeParse({ rating: 0, review_text: 'a'.repeat(30) })
        .success
    ).toBe(false);
  });

  it('rejects review_text shorter than 20 characters', () => {
    expect(createReviewSchema.safeParse({ review_text: 'short' }).success).toBe(
      false
    );
  });

  it('moderation schema requires APPROVED/REJECTED', () => {
    const ok = moderateReviewSchema.safeParse({
      review_id: validReviewId,
      status: 'APPROVED',
    });
    expect(ok.success).toBe(true);

    const bad = moderateReviewSchema.safeParse({
      review_id: validReviewId,
      status: 'PENDING',
    });
    expect(bad.success).toBe(false);
  });
});

describe('Rate limiter', () => {
  it('allows up to max attempts in the window', () => {
    const cfg = { max: 3, windowMs: 1000 };
    const t0 = 1_000_000;
    expect(consume('user:A', cfg, t0).allowed).toBe(true);
    expect(consume('user:A', cfg, t0 + 10).allowed).toBe(true);
    expect(consume('user:A', cfg, t0 + 20).allowed).toBe(true);
    expect(consume('user:A', cfg, t0 + 30).allowed).toBe(false);
  });

  it('resets the counter after the window elapses', () => {
    const cfg = { max: 1, windowMs: 1000 };
    const t0 = 1_000_000;
    expect(consume('user:B', cfg, t0).allowed).toBe(true);
    expect(consume('user:B', cfg, t0 + 100).allowed).toBe(false);
    // After window
    expect(consume('user:B', cfg, t0 + 1500).allowed).toBe(true);
  });

  it('isolates buckets by key', () => {
    const cfg = { max: 1, windowMs: 1000 };
    const t0 = 1_000_000;
    expect(consume('user:C', cfg, t0).allowed).toBe(true);
    expect(consume('user:D', cfg, t0).allowed).toBe(true);
    expect(consume('user:C', cfg, t0 + 10).allowed).toBe(false);
  });

  it('exposes reasonable defaults for production profiles', () => {
    expect(RATE_LIMITS.membershipSubmit.max).toBeGreaterThan(0);
    expect(RATE_LIMITS.reviewSubmit.max).toBeGreaterThan(0);
    expect(RATE_LIMITS.oauthSignInIp.max).toBeGreaterThan(0);
    expect(RATE_LIMITS.oauthSignInUser.max).toBeGreaterThan(0);
  });

  it('per-user buckets do not collide across users', () => {
    const cfg = RATE_LIMITS.oauthSignInUser;
    const t0 = 1_000_000;
    // 50 distinct users on the same IP — none should be blocked
    for (let i = 0; i < 50; i++) {
      expect(consume(`user:${i}`, cfg, t0).allowed).toBe(true);
    }
  });

  it('per-user OAuth bucket allows the configured quota', () => {
    const cfg = RATE_LIMITS.oauthSignInUser;
    const t0 = 1_000_000;
    for (let i = 0; i < cfg.max; i++) {
      expect(consume('user:shared', cfg, t0 + i).allowed).toBe(true);
    }
    expect(consume('user:shared', cfg, t0 + cfg.max).allowed).toBe(false);
  });
});

describe('getRequestIp — header chain', () => {
  it('uses the first x-forwarded-for entry', () => {
    const h = new Headers({
      'x-forwarded-for': '203.0.113.5, 10.0.0.1, 10.0.0.2',
      'x-real-ip': '10.0.0.99',
    });
    expect(getRequestIp(h)).toBe('203.0.113.5');
  });

  it('falls back to x-real-ip when x-forwarded-for is missing', () => {
    const h = new Headers({ 'x-real-ip': '198.51.100.7' });
    expect(getRequestIp(h)).toBe('198.51.100.7');
  });

  it('returns "unknown" when no IP header is present', () => {
    expect(getRequestIp(new Headers())).toBe('unknown');
  });

  it('treats two students behind the same NAT as the same IP', () => {
    const nat = new Headers({ 'x-forwarded-for': '203.0.113.42' });
    expect(getRequestIp(nat)).toBe('203.0.113.42');
    expect(getRequestIp(nat)).toBe('203.0.113.42');
  });
});

describe('Shared network scenarios', () => {
  it('50 distinct users from the same IP do not exhaust the per-user bucket', () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 50; i++) {
      const result = consume(
        `submit-membership:user:${i}`,
        RATE_LIMITS.membershipSubmit,
        t0
      );
      expect(result.allowed).toBe(true);
    }
  });

  it('IP-keyed bucket allows a generous number of attempts', () => {
    const t0 = 1_000_000;
    for (let i = 0; i < RATE_LIMITS.oauthSignInIp.max; i++) {
      const result = consume(
        'oauth-signin-ip:203.0.113.42',
        RATE_LIMITS.oauthSignInIp,
        t0 + i
      );
      expect(result.allowed).toBe(true);
    }
  });

  it('per-user bucket still blocks a single user from spamming', () => {
    const t0 = 1_000_000;
    const cfg = RATE_LIMITS.membershipSubmit;
    for (let i = 0; i < cfg.max; i++) {
      expect(
        consume('submit-membership:user:spammer', cfg, t0 + i).allowed
      ).toBe(true);
    }
    expect(
      consume('submit-membership:user:spammer', cfg, t0 + cfg.max).allowed
    ).toBe(false);
  });
});

describe('Admin action constants', () => {
  it('contains required audit actions', async () => {
    const { ADMIN_ACTIONS } = await import('@/lib/constants/admin-actions');
    expect(ADMIN_ACTIONS.APPROVED_APPLICATION).toBeTruthy();
    expect(ADMIN_ACTIONS.VERIFIED_PAYMENT).toBeTruthy();
    expect(ADMIN_ACTIONS.TOGGLED_EVENT_PUBLISHED).toBeTruthy();
    expect(ADMIN_ACTIONS.TOGGLED_ACTIVITY_PUBLISHED).toBeTruthy();
    expect(ADMIN_ACTIONS.CREATED_EVENT_MATERIAL).toBeTruthy();
    expect(ADMIN_ACTIONS.DELETED_EVENT_MATERIAL).toBeTruthy();
    expect(ADMIN_ACTIONS.REORDERED_ACTIVITIES).toBeTruthy();
    expect(ADMIN_ACTIONS.DELETED_REVIEW).toBeTruthy();
  });
});
