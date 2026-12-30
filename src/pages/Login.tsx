import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { AuthShell, authLink, FormError } from '@/components/auth/AuthShell'
import { Input } from '@/components/ui/Input'
import { PrimaryButton } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'

const loginSchema = z.object({
  email: z.string().min(1, 'Enter your email address').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

type LoginFields = z.infer<typeof loginSchema>

export const Login: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFields) => {
    setFormError(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      setFormError(
        error.message === 'Invalid login credentials'
          ? 'Incorrect email or password.'
          : error.message
      )
      return
    }

    const redirect = searchParams.get('redirect')
    navigate(redirect || '/profile')
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to track your orders and check out faster."
      footer={
        <>
          New to Aurexiva? <Link to="/register" className={authLink}>Create an account</Link>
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
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            labelAction={
              <Link to="/forgot-password" className="text-[13px] text-secondary hover:text-primary">
                Forgot password?
              </Link>
            }
            error={errors.password?.message}
            disabled={isSubmitting}
            {...register('password')}
          />
          <PrimaryButton type="submit" size="lg" isLoading={isSubmitting} className="mt-1 w-full">
            Sign in
          </PrimaryButton>
        </form>
    </AuthShell>
  )
}
