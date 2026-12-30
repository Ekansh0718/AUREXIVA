import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/AuthShell'
import { Input } from '@/components/ui/Input'
import { PrimaryButton } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
})

type ForgotPasswordFields = z.infer<typeof forgotPasswordSchema>

export const ForgotPassword: React.FC = () => {
  const [formError, setFormError] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFields>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = async (data: ForgotPasswordFields) => {
    setFormError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    if (error) {
      setFormError(error.message)
      return
    }

    setSubmittedEmail(data.email)
  }

  if (submittedEmail) {
    return (
      <AuthShell className="text-center flex flex-col items-center gap-4">
          <MailCheck className="h-10 w-10 text-accent" />
          <h1 className="text-h1 font-semibold text-primary">Check your inbox</h1>
          <p className="text-[14px] text-secondary leading-relaxed">
            If an account exists for <span className="font-semibold text-primary">{submittedEmail}</span>, we sent a
            link to reset your password.
          </p>
          <Link to="/login" className="mt-2 text-xs font-semibold text-accent underline hover:text-accent/80 transition-colors">
            Back to Sign In
          </Link>
        </AuthShell>
    )
  }

  return (
    <AuthShell>
        <div className="flex flex-col gap-1.5 mb-6">
          <h1 className="text-h1 font-semibold text-primary">Reset Password</h1>
          <p className="text-[14px] text-secondary">
            Enter your account email and we'll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {formError && (
            <p className="text-xs text-error font-medium bg-error/5 border border-error/20 rounded-xl px-3.5 py-2.5">
              {formError}
            </p>
          )}

          <Input
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            disabled={isSubmitting}
            {...register('email')}
          />

          <PrimaryButton type="submit" isLoading={isSubmitting} className="w-full mt-2">
            Send Reset Link
          </PrimaryButton>
        </form>

        <p className="mt-6 text-center text-[14px] text-secondary font-medium">
          Remembered your password?{' '}
          <Link to="/login" className="text-primary hover:text-accent font-semibold underline transition-colors">
            Sign in
          </Link>
        </p>
      </AuthShell>
  )
}
