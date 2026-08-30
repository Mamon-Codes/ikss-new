import { z } from 'zod/v4';

export const activityFormSchema = z.object({
  title: z
    .string()
    .min(2, 'Title must be at least 2 characters')
    .max(200, 'Title must be at most 200 characters'),
  short_description: z
    .string()
    .max(500, 'Short description must be at most 500 characters')
    .optional()
    .or(z.literal('')),
  description: z
    .string()
    .max(10000, 'Description must be at most 10,000 characters')
    .optional()
    .or(z.literal('')),
  icon: z
    .string()
    .max(100, 'Icon name must be at most 100 characters')
    .optional()
    .or(z.literal('')),
  cover_image: z.string().optional().or(z.literal('')),
  display_order: z.coerce.number().int().min(0).default(0),
  published: z.boolean().default(false),
});

export type ActivityFormValues = z.infer<typeof activityFormSchema>;
