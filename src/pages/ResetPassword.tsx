import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthShell, FormError } from '@/components/auth/AuthShell'
import { Input } from '@/components/ui/Input'
import { PrimaryButton } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'

const resetPasswordSchema = z
  .object({
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type ResetPasswordFields = z.infer<typeof resetPasswordSchema>

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [isRecoveryReady, setIsRecoveryReady] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFields>({
    resolver: zodResolver(resetPasswordSchema),
  })

  useEffect(() => {
    // Supabase exchanges the recovery link's token for a session automatically
    // (detectSessionInUrl) and fires this event once that session is ready.
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setIsRecoveryReady(true)
    })

    // If the session already exists by the time this page mounts (e.g. fast
    // token exchange), the event above may have already fired — check directly.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setIsRecoveryReady(true)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const onSubmit = async (data: ResetPasswordFields) => {
    setFormError(null)
    const { error } = await supabase.auth.updateUser({ password: data.password })

    if (error) {
      setFormError(error.message)
      return
    }

    navigate('/profile')
  }

  if (!isRecoveryReady) {
    return (
      <AuthShell title="This link has expired" description="Request a new password reset link to continue.">
        <Link to="/forgot-password" className="inline-grid h-12 w-full place-items-center rounded-full bg-primary text-[15px] font-medium text-white hover:bg-primary/90">
          Request a new link
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell title="Set a new password" description="Choose a new password for your account.">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <FormError message={formError} />
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            helperText="At least 6 characters"
            error={errors.password?.message}
            disabled={isSubmitting}
            {...register('password')}
          />
          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            disabled={isSubmitting}
            {...register('confirmPassword')}
          />
          <PrimaryButton type="submit" size="lg" isLoading={isSubmitting} className="mt-1 w-full">
            Update password
          </PrimaryButton>
        </form>
    </AuthShell>
  )
}
