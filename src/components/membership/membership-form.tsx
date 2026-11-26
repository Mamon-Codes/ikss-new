'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { CheckCircle, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { submitMembershipApplication } from '@/actions/membership';
import {
  fullApplicationSchema,
  type FullApplicationData,
} from '@/lib/validations/membership';
import type { PaymentMethod } from '@/types';
import { fadeInUp } from '@/lib/motion';

interface MembershipFormProps {
  membershipFee: number;
  currency: string;
  userEmail: string;
  paymentNumbers?: Record<string, string> | null;
}

const STEPS = ['Personal Info', 'About You', 'Payment', 'Review & Submit'];

const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  icon: string;
  type: 'online' | 'cash';
}[] = [
  { value: 'BKASH', label: 'bKash', icon: '📱', type: 'online' },
  { value: 'NAGAD', label: 'Nagad', icon: '📲', type: 'online' },
  { value: 'ROCKET', label: 'Rocket', icon: '🚀', type: 'online' },
  { value: 'CASH', label: 'Cash', icon: '💵', type: 'cash' },
];

type SubmitResult = { success: true; reference_id: string } | null;

export function MembershipForm({
  membershipFee,
  currency,
  userEmail,
  paymentNumbers,
}: MembershipFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitResult, setSubmitResult] = useState<SubmitResult>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Redirect to homepage after successful submission
  useEffect(() => {
    if (submitResult?.success) {
      const timer = setTimeout(() => {
        router.push('/');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [submitResult, router]);

  const form = useForm<FullApplicationData>({
    resolver: zodResolver(fullApplicationSchema),
    defaultValues: {
      full_name: '',
      department: '',
      registration_number: '',
      phone: '',
      email: userEmail,
      skills: '',
      learning_interests: '',
      why_join: '',
      payment_method: 'BKASH',
      transaction_id: '',
      sender_phone: '',
      cash_received_by: '',
      cash_note: '',
    },
    mode: 'onTouched',
  });

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = form;
  const paymentMethod = watch('payment_method');
  const isOnline = ['BKASH', 'NAGAD', 'ROCKET'].includes(paymentMethod);

  // Field groups per step for targeted validation
  const stepFields: (keyof FullApplicationData)[][] = [
    ['full_name', 'department', 'registration_number', 'phone', 'email'],
    ['why_join'],
    isOnline
      ? ['payment_method', 'transaction_id', 'sender_phone']
      : ['payment_method', 'cash_received_by'],
    [],
  ];

  async function goNext() {
    const fields = stepFields[step];
    const valid = await trigger(fields);
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function onSubmit(data: FullApplicationData) {
    setServerError(null);
    startTransition(async () => {
      const result = await submitMembershipApplication(data);
      if (result.success) {
        setSubmitResult({ success: true, reference_id: result.reference_id! });
      } else {
        setServerError(result.error ?? 'Submission failed. Please try again.');
      }
    });
  }

  // ─── Success screen ───────────────────────────────────────────────────────
  if (submitResult?.success) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="flex flex-col items-center gap-6 py-16 text-center"
      >
        <Card className="w-full max-w-md border-0 shadow-xl">
          <CardContent className="flex flex-col items-center gap-6 py-12 text-center">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-full ${'bg-status-verified-bg text-status-verified'}`}
            >
              <CheckCircle className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-foreground text-2xl font-bold">
                Application Submitted!
              </h2>
              <p className="text-foreground-muted mt-2">
                Your application and payment details have been received. Our
                team will review everything and get back to you soon.
              </p>
            </div>
            <div className="bg-status-verified-bg rounded-xl px-8 py-4">
              <p className="text-foreground-muted text-sm">Your Reference ID</p>
              <p className="text-status-verified mt-1 font-mono text-2xl font-bold">
                {submitResult.reference_id}
              </p>
              <p className="text-foreground-muted mt-1 text-xs">
                Save this for future reference
              </p>
            </div>
            <p className="text-foreground-muted text-sm">
              Redirecting to homepage in a few seconds...
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const formValues = form.getValues();

  return (
    <div className="space-y-6">
      {/* Stepper header */}
      <div className="flex items-center justify-between">
        {STEPS.map((label, idx) => (
          <div key={label} className="flex flex-1 flex-col items-center">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                idx < step
                  ? 'bg-primary text-foreground-on-primary'
                  : idx === step
                    ? 'bg-primary text-foreground-on-primary ring-primary/20 ring-4'
                    : 'bg-surface-muted text-foreground-muted'
              }`}
            >
              {idx < step ? (
                <CheckCircle className="text-foreground-on-primary h-5 w-5" />
              ) : (
                idx + 1
              )}
            </div>
            <span
              className={`mt-1.5 hidden text-xs font-medium sm:block ${
                idx === step ? 'text-primary' : 'text-foreground-muted'
              }`}
            >
              {label}
            </span>
            {/* Connector line */}
            {idx < STEPS.length - 1 && (
              <div
                className={`absolute mt-4 h-px w-full max-w-[120px] ${
                  idx < step ? 'bg-primary' : 'bg-border'
                }`}
                style={{
                  position: 'relative',
                  marginTop: '-22px',
                  left: '50%',
                  zIndex: -1,
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form card */}
      <Card className="border-0 shadow-xl">
        <CardContent className="px-6 pt-8 pb-6 sm:px-8">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* ── Step 0: Personal Info ─────────────────────────────────── */}
            {step === 0 && (
              <div className="space-y-5">
                <h2 className="text-foreground text-lg font-semibold">
                  Personal Information
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name *</Label>
                    <Input
                      id="full_name"
                      placeholder="Your full name"
                      {...register('full_name')}
                      className={
                        errors.full_name ? 'border-status-rejected' : ''
                      }
                    />
                    {errors.full_name && (
                      <p className="text-status-rejected text-xs">
                        {errors.full_name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <Input
                      id="department"
                      placeholder="e.g., Computer Science"
                      {...register('department')}
                      className={
                        errors.department ? 'border-status-rejected' : ''
                      }
                    />
                    {errors.department && (
                      <p className="text-status-rejected text-xs">
                        {errors.department.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="registration_number">
                      Registration / Roll No. *
                    </Label>
                    <Input
                      id="registration_number"
                      placeholder="Your university roll/registration"
                      {...register('registration_number')}
                      className={
                        errors.registration_number
                          ? 'border-status-rejected'
                          : ''
                      }
                    />
                    {errors.registration_number && (
                      <p className="text-status-rejected text-xs">
                        {errors.registration_number.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="01XXXXXXXXX"
                      {...register('phone')}
                      className={errors.phone ? 'border-status-rejected' : ''}
                    />
                    {errors.phone && (
                      <p className="text-status-rejected text-xs">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      {...register('email')}
                      className={errors.email ? 'border-status-rejected' : ''}
                    />
                    {errors.email && (
                      <p className="text-status-rejected text-xs">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 1: About You ─────────────────────────────────────── */}
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="text-foreground text-lg font-semibold">
                  About You
                </h2>

                <div className="space-y-2">
                  <Label htmlFor="why_join">
                    Why do you want to join IKSS? *
                  </Label>
                  <Textarea
                    id="why_join"
                    rows={5}
                    placeholder="Tell us your motivation for joining... (min 20 characters)"
                    {...register('why_join')}
                    className={errors.why_join ? 'border-status-rejected' : ''}
                  />
                  {errors.why_join && (
                    <p className="text-status-rejected text-xs">
                      {errors.why_join.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="skills">
                    Skills{' '}
                    <span className="text-foreground-muted text-xs font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Textarea
                    id="skills"
                    rows={3}
                    placeholder="e.g., Quranic recitation, graphic design, public speaking..."
                    {...register('skills')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="learning_interests">
                    What would you like to learn?{' '}
                    <span className="text-foreground-muted text-xs font-normal">
                      (optional)
                    </span>
                  </Label>
                  <Textarea
                    id="learning_interests"
                    rows={3}
                    placeholder="e.g., Islamic history, Arabic, leadership..."
                    {...register('learning_interests')}
                  />
                </div>
              </div>
            )}

            {/* ── Step 2: Payment ───────────────────────────────────────── */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-foreground text-lg font-semibold">
                    Payment Details
                  </h2>
                  <p className="text-foreground-muted mt-1 text-sm">
                    Membership fee:{' '}
                    <strong>
                      {currency} {membershipFee}
                    </strong>
                  </p>
                </div>

                {/* Payment method selector */}
                <div className="space-y-3">
                  <Label>Payment Method *</Label>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {PAYMENT_METHODS.map((method) => {
                      const isSelected = paymentMethod === method.value;
                      return (
                        <label
                          key={method.value}
                          className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 px-3 py-4 text-center transition-all ${
                            isSelected
                              ? 'border-primary bg-primary-muted text-primary'
                              : 'border-border-strong bg-surface text-foreground-muted hover:border-primary/30'
                          }`}
                        >
                          <input
                            type="radio"
                            className="sr-only"
                            value={method.value}
                            {...register('payment_method')}
                          />
                          <span className="text-2xl">{method.icon}</span>
                          <span className="text-foreground text-sm font-semibold">
                            {method.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Payment number for selected online method */}
                {isOnline &&
                  paymentNumbers &&
                  paymentNumbers[paymentMethod] && (
                    <div className="border-status-info-bg bg-status-info-bg/20 text-status-info rounded-lg border p-4 text-sm">
                      <p className="font-semibold">
                        Send {currency} {membershipFee} to this {paymentMethod}{' '}
                        number:
                      </p>
                      <p className="mt-1 font-mono text-lg font-bold tracking-wide">
                        {paymentNumbers[paymentMethod]}
                      </p>
                    </div>
                  )}

                {/* Online payment fields */}
                {isOnline && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="transaction_id">Transaction ID *</Label>
                      <Input
                        id="transaction_id"
                        placeholder="e.g., 8N7A2K3B"
                        {...register('transaction_id')}
                        className={
                          errors.transaction_id ? 'border-status-rejected' : ''
                        }
                      />
                      {errors.transaction_id && (
                        <p className="text-status-rejected text-xs">
                          {errors.transaction_id.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="sender_phone">
                        Sender Phone Number *
                      </Label>
                      <Input
                        id="sender_phone"
                        type="tel"
                        placeholder="01XXXXXXXXX"
                        {...register('sender_phone')}
                        className={
                          errors.sender_phone ? 'border-status-rejected' : ''
                        }
                      />
                      {errors.sender_phone && (
                        <p className="text-status-rejected text-xs">
                          {errors.sender_phone.message}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Cash payment fields */}
                {!isOnline && (
                  <div className="space-y-4">
                    <div className="border-status-pending-bg bg-status-pending-bg/20 text-status-pending rounded-lg border p-4 text-sm">
                      Please pay in cash to an authorized IKSS representative
                      and fill in the details below.
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cash_received_by">
                        Cash Received By *
                      </Label>
                      <Input
                        id="cash_received_by"
                        placeholder="Name of the person who received the cash"
                        {...register('cash_received_by')}
                        className={
                          errors.cash_received_by
                            ? 'border-status-rejected'
                            : ''
                        }
                      />
                      {errors.cash_received_by && (
                        <p className="text-status-rejected text-xs">
                          {errors.cash_received_by.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cash_note">
                        Note{' '}
                        <span className="text-foreground-muted text-xs font-normal">
                          (optional)
                        </span>
                      </Label>
                      <Textarea
                        id="cash_note"
                        rows={2}
                        placeholder="Any additional notes about the cash payment"
                        {...register('cash_note')}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Step 3: Review & Submit ───────────────────────────────── */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-foreground text-lg font-semibold">
                  Review & Submit
                </h2>
                <p className="text-foreground-muted text-sm">
                  Please review your information before submitting.
                </p>

                {/* Personal info summary */}
                <div className="border-border bg-surface-muted rounded-xl border p-5">
                  <h3 className="text-foreground-muted mb-3 text-sm font-semibold tracking-wide uppercase">
                    Personal Info
                  </h3>
                  <dl className="grid grid-cols-1 gap-y-2 text-sm sm:grid-cols-2">
                    {[
                      ['Full Name', formValues.full_name],
                      ['Department', formValues.department],
                      ['Reg. No.', formValues.registration_number],
                      ['Phone', formValues.phone],
                      ['Email', formValues.email],
                    ].map(([k, v]) => (
                      <div key={k} className="flex gap-2">
                        <dt className="text-foreground-muted min-w-[90px] font-medium">
                          {k}:
                        </dt>
                        <dd className="text-foreground">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* About you summary */}
                <div className="border-border bg-surface-muted rounded-xl border p-5">
                  <h3 className="text-foreground-muted mb-3 text-sm font-semibold tracking-wide uppercase">
                    About You
                  </h3>
                  <div className="text-foreground space-y-2 text-sm">
                    <p>
                      <strong>Why join:</strong> {formValues.why_join || '—'}
                    </p>
                    {formValues.skills && (
                      <p>
                        <strong>Skills:</strong> {formValues.skills}
                      </p>
                    )}
                    {formValues.learning_interests && (
                      <p>
                        <strong>Learning interests:</strong>{' '}
                        {formValues.learning_interests}
                      </p>
                    )}
                  </div>
                </div>

                {/* Payment summary */}
                <div className="border-border bg-surface-muted rounded-xl border p-5">
                  <h3 className="text-foreground-muted mb-3 text-sm font-semibold tracking-wide uppercase">
                    Payment
                  </h3>
                  <dl className="grid grid-cols-1 gap-y-2 text-sm sm:grid-cols-2">
                    {[
                      ['Amount', `${currency} ${membershipFee}`],
                      [
                        'Method',
                        PAYMENT_METHODS.find((m) => m.value === paymentMethod)
                          ?.label ?? paymentMethod,
                      ],
                      ...(isOnline
                        ? [
                            ['Txn ID', formValues.transaction_id || '—'],
                            ['Sender Phone', formValues.sender_phone || '—'],
                          ]
                        : [
                            ['Received By', formValues.cash_received_by || '—'],
                            ...(formValues.cash_note
                              ? [['Note', formValues.cash_note]]
                              : []),
                          ]),
                    ].map(([k, v]) => (
                      <div key={k} className="flex gap-2">
                        <dt className="text-foreground-muted min-w-[90px] font-medium">
                          {k}:
                        </dt>
                        <dd className="text-foreground font-mono">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {serverError && (
                  <div className="border-status-rejected-bg bg-status-rejected-bg/20 text-status-rejected rounded-lg border px-4 py-3 text-sm">
                    {serverError}
                  </div>
                )}
              </div>
            )}

            {/* ── Navigation ───────────────────────────────────────────── */}
            <div className="mt-8 flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={step === 0 || isPending}
                className="gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>

              {step < STEPS.length - 1 ? (
                <Button
                  type="button"
                  onClick={goNext}
                  disabled={isPending}
                  className="bg-primary hover:bg-primary-hover gap-1"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isPending}
                  className="bg-primary hover:bg-primary-hover min-w-[140px]"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Step indicator */}
      <p className="text-foreground-muted text-center text-xs">
        Step {step + 1} of {STEPS.length}
      </p>
    </div>
  );
}
