import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { AuthShell } from '@/components/auth/AuthShell'
import { Input } from '@/components/ui/Input'
import { PrimaryButton } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email is required').email('Invalid email address'),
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
      <AuthShell className="text-center flex flex-col items-center gap-4">
          <MailCheck className="h-10 w-10 text-accent" />
          <h1 className="text-h1 font-semibold text-primary">Check your inbox</h1>
          <p className="text-[14px] text-secondary leading-relaxed">
            We sent a verification link to <span className="font-semibold text-primary">{submittedEmail}</span>.
            Confirm your email, then sign in to continue.
          </p>
          <Link to="/login" className="mt-2 text-xs font-semibold text-accent underline hover:text-accent/80 transition-colors">
            Go to Sign In
          </Link>
        </AuthShell>
    )
  }

  return (
    <AuthShell>
        <div className="flex flex-col gap-1.5 mb-6">
          <h1 className="text-h1 font-semibold text-primary">Create Account</h1>
          <p className="text-[14px] text-secondary">
            Sign up to track orders, save items, and speed up checkout on Aurexiva Products.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {formError && (
            <p className="text-xs text-error font-medium bg-error/5 border border-error/20 rounded-xl px-3.5 py-2.5">
              {formError}
            </p>
          )}

          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            error={errors.name?.message}
            disabled={isSubmitting}
            {...register('name')}
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="name@example.com"
            error={errors.email?.message}
            disabled={isSubmitting}
            {...register('email')}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            disabled={isSubmitting}
            {...register('password')}
          />

          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            error={errors.confirmPassword?.message}
            disabled={isSubmitting}
            {...register('confirmPassword')}
          />

          <PrimaryButton type="submit" isLoading={isSubmitting} className="w-full mt-2">
            Register
          </PrimaryButton>
        </form>

        <p className="mt-6 text-center text-[14px] text-secondary font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:text-accent font-semibold underline transition-colors">
            Sign in
          </Link>
        </p>
      </AuthShell>
  )
}
