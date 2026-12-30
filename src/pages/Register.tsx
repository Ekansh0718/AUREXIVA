import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { AuthShell, authLink, FormError } from '@/components/auth/AuthShell'
import { Input } from '@/components/ui/Input'
import { PrimaryButton } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Enter your email address').email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type RegisterFields = z.infer<typeof registerSchema>

export const Register: React.FC = () => {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFields>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFields) => {
    setFormError(null)
    const { data: signUpData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.name },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    })

    if (error) {
      setFormError(error.message)
      return
    }

    // If email confirmation is disabled on the project, Supabase returns an
    // active session immediately — skip the "check your email" step.
    if (signUpData.session) {
      navigate('/profile')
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
            We sent a verification link to <span className="font-semibold text-primary">{submittedEmail}</span>. Confirm
            your email, then sign in.
          </>
        }
      >
        <Link to="/login" className="inline-grid h-12 w-full place-items-center rounded-full bg-primary text-[15px] font-medium text-white hover:bg-primary/90">
          Go to sign in
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title="Create your account"
      description="Track your orders and check out faster next time."
      footer={
        <>
          Already have an account? <Link to="/login" className={authLink}>Sign in</Link>
        </>
      }
    >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <FormError message={formError} />
          <Input
            label="Full name"
            type="text"
            autoComplete="name"
            error={errors.name?.message}
            disabled={isSubmitting}
            {...register('name')}
          />
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            disabled={isSubmitting}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            helperText="At least 6 characters"
            error={errors.password?.message}
            disabled={isSubmitting}
            {...register('password')}
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            disabled={isSubmitting}
            {...register('confirmPassword')}
          />
          <PrimaryButton type="submit" size="lg" isLoading={isSubmitting} className="mt-1 w-full">
            Create account
          </PrimaryButton>
        </form>

        <p className="mt-4 text-[13px] leading-relaxed text-secondary">
          By creating an account you agree to our{' '}
          <Link to="/policies/terms" className="underline underline-offset-2 hover:text-primary">Terms of Service</Link> and{' '}
          <Link to="/policies/privacy" className="underline underline-offset-2 hover:text-primary">Privacy Policy</Link>.
        </p>
    </AuthShell>
  )
}
