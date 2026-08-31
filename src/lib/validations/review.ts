import { z } from 'zod';

export const createReviewSchema = z.object({
  rating: z
    .number()
    .int('Rating must be a whole number')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5')
    .nullable()
    .optional(),
  review_text: z
    .string()
    .min(20, 'Review must be at least 20 characters')
    .max(2000, 'Review must not exceed 2000 characters'),
});

export const moderateReviewSchema = z.object({
  review_id: z.string().uuid('Invalid review ID'),
  status: z.enum(['APPROVED', 'REJECTED']),
  moderation_note: z
    .string()
    .max(500, 'Moderation note must not exceed 500 characters')
    .optional(),
});

export type CreateReviewData = z.infer<typeof createReviewSchema>;
export type ModerateReviewData = z.infer<typeof moderateReviewSchema>;
