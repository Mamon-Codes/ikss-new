import { z } from 'zod/v4';

export const eventFormSchema = z.object({
  title: z
    .string()
    .min(2, 'Title must be at least 2 characters')
    .max(200, 'Title must be at most 200 characters'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(50000, 'Description must be at most 50,000 characters'),
  event_type: z.enum([
    'WEEKLY',
    'MONTHLY',
    'SEASONAL',
    'SPECIAL',
    'WORKSHOP',
    'DAWAH',
    'SOCIAL',
    'OTHER',
  ]),
  cover_image: z.string().optional().or(z.literal('')),
  location: z
    .string()
    .max(500, 'Location must be at most 500 characters')
    .optional()
    .or(z.literal('')),
  start_at: z.string().optional().or(z.literal('')),
  end_at: z.string().optional().or(z.literal('')),
  registration_required: z.boolean().default(false),
  registration_url: z
    .string()
    .max(1000, 'Registration URL must be at most 1000 characters')
    .optional()
    .or(z.literal('')),
  published: z.boolean().default(false),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;
