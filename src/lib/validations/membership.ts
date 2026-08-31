import { z } from 'zod';

export const personalInfoSchema = z.object({
  full_name: z
    .string()
    .min(3, 'Full name must be at least 3 characters')
    .max(100),
  department: z.string().min(2, 'Department is required').max(100),
  registration_number: z
    .string()
    .min(4, 'Registration / Roll number is required')
    .max(50),
  phone: z
    .string()
    .regex(
      /^(?:\+880|0)1[3-9]\d{8}$/,
      'Enter a valid Bangladeshi phone number'
    ),
  email: z.string().email('Enter a valid email address'),
});

export const aboutYouSchema = z.object({
  skills: z.string().max(500).optional(),
  learning_interests: z.string().max(500).optional(),
  why_join: z
    .string()
    .min(20, 'Please write at least 20 characters about why you want to join')
    .max(1000),
});

const onlinePaymentSchema = z.object({
  payment_method: z.enum(['BKASH', 'NAGAD', 'ROCKET']),
  transaction_id: z.string().min(1, 'Transaction ID is required').max(100),
  sender_phone: z
    .string()
    .regex(
      /^(?:\+880|0)1[3-9]\d{8}$/,
      'Enter the phone number used for payment'
    ),
  cash_received_by: z.string().optional(),
  cash_note: z.string().optional(),
});

const cashPaymentSchema = z.object({
  payment_method: z.literal('CASH'),
  transaction_id: z.string().optional(),
  sender_phone: z.string().optional(),
  cash_received_by: z.string().min(1, 'Specify who received the cash').max(100),
  cash_note: z.string().max(500).optional(),
});

export const paymentSchema = z.discriminatedUnion('payment_method', [
  onlinePaymentSchema,
  cashPaymentSchema,
]);

export type PaymentFormData = z.infer<typeof paymentSchema>;

// Combined schema for the full application used server-side
export const fullApplicationSchema = personalInfoSchema
  .merge(aboutYouSchema)
  .merge(
    z.object({
      payment_method: z.enum(['BKASH', 'NAGAD', 'ROCKET', 'CASH']),
      transaction_id: z.string().optional(),
      sender_phone: z.string().optional(),
      cash_received_by: z.string().optional(),
      cash_note: z.string().optional(),
    })
  )
  .superRefine((data, ctx) => {
    if (['BKASH', 'NAGAD', 'ROCKET'].includes(data.payment_method)) {
      if (!data.transaction_id || data.transaction_id.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Transaction ID is required for online payments',
          path: ['transaction_id'],
        });
      }
      if (!data.sender_phone || data.sender_phone.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Sender phone is required for online payments',
          path: ['sender_phone'],
        });
      }
    }
    if (data.payment_method === 'CASH') {
      if (!data.cash_received_by || data.cash_received_by.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please specify who received the cash',
          path: ['cash_received_by'],
        });
      }
    }
  });

export type FullApplicationData = z.infer<typeof fullApplicationSchema>;

// Admin action schemas
export const verifyPaymentSchema = z.object({
  payment_id: z.string().uuid(),
});

export const rejectPaymentSchema = z.object({
  payment_id: z.string().uuid(),
  rejection_reason: z.string().min(1, 'Rejection reason is required').max(500),
});

export const approveApplicationSchema = z.object({
  application_id: z.string().uuid(),
  admin_note: z.string().max(500).optional(),
});

export const rejectApplicationSchema = z.object({
  application_id: z.string().uuid(),
  admin_note: z.string().min(1, 'Admin note is required').max(500),
});
