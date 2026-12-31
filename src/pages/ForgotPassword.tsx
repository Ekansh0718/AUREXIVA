import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { AuthShell, authLink, FormError } from '@/components/auth/AuthShell'
import { Input } from '@/components/ui/Input'
import { PrimaryButton } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Enter your email address').email('Enter a valid email address'),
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
      <AuthShell
        icon={<MailCheck className="h-5 w-5" strokeWidth={1.75} />}
        title="Check your inbox"
        description={
          <>
            If an account exists for <span className="font-semibold text-primary">{submittedEmail}</span>, we sent a link
            to reset your password.
          </>
        }
      >
        <Link to="/login" className="inline-grid h-12 w-full place-items-center rounded-full bg-primary text-[15px] font-medium text-white hover:bg-primary/90">
          Back to sign in
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Reset your password"
      description="Enter your account email and we'll send you a reset link."
      footer={
        <>
          Remembered your password? <Link to="/login" className={authLink}>Sign in</Link>
        </>
      }
    >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <FormError message={formError} />
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            disabled={isSubmitting}
            {...register('email')}
          />
          <PrimaryButton type="submit" size="lg" isLoading={isSubmitting} className="mt-1 w-full">
            Send reset link
          </PrimaryButton>
        </form>
    </AuthShell>
  )
}
