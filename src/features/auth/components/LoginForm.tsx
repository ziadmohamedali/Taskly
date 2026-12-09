import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { Button } from '../../../components/ui/atoms/Button'
import { FormField } from '../../../components/ui/molecules/FormField'
import { PasswordField } from '../../../components/ui/molecules/PasswordField'
import { useAuth } from '../hooks/useAuth'
import type { LoginValues } from '../types/auth.types'
import { loginSchema } from '../schemas/auth.schema'
import { LoginRequestError } from '../services/auth.service'
import { FieldError } from './FieldError'

interface LoginFormProps {
  authError?: string | undefined
  authNotice?: string | undefined
}

export function LoginForm({ authError = '', authNotice = '' }: LoginFormProps) {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [requestError, setRequestError] = useState(authError)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    mode: 'onBlur',
  })

  const onSubmit: SubmitHandler<LoginValues> = async (values) => {
    setRequestError('')
    try {
      await signIn(
        { email: values.email, password: values.password },
        values.rememberMe,
      )
      navigate('/project', { replace: true })
    } catch (error) {
      setRequestError(
        error instanceof LoginRequestError
          ? error.message
          : 'Invalid email or password.',
      )
    }
  }

  return (
    <form
      className="space-y-6 pb-4"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      {authNotice && (
        <p
          className="rounded-auth-card border-taskly-success/30 bg-taskly-success/10 text-taskly-success-strong border px-3 py-2 text-sm"
          role="status"
        >
          {authNotice}
        </p>
      )}
      <FormField
        id="login-email"
        label="Email"
        error={
          <FieldError id="login-email-error" message={errors.email?.message} />
        }
        inputProps={{
          ...register('email'),
          'aria-describedby': errors.email ? 'login-email-error' : undefined,
          'aria-invalid': Boolean(errors.email),
          autoComplete: 'email',
          placeholder: 'yourname@company.com',
          type: 'email',
        }}
      />

      <PasswordField
        ariaDescribedBy={errors.password ? 'login-password-error' : undefined}
        ariaInvalid={Boolean(errors.password)}
        error={
          <FieldError
            id="login-password-error"
            message={errors.password?.message}
          />
        }
        id="login-password"
        label="Password"
        onToggleVisibility={() => setShowPassword((visible) => !visible)}
        placeholder="Enter your password"
        registration={register('password')}
        showPassword={showPassword}
      />

      <div className="flex items-center justify-between gap-4">
        <label className="text-taskly-text-secondary flex cursor-pointer items-center gap-2 text-xs leading-4">
          <input
            {...register('rememberMe')}
            className="accent-taskly-action size-4"
            type="checkbox"
          />
          Remember Me
        </label>
        <Link
          className="text-taskly-action focus-visible:outline-taskly-action border-0 bg-transparent p-0 text-xs leading-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
          to="/forgot-password"
        >
          Forgot Password?
        </Link>
      </div>

      {requestError && (
        <p
          className="rounded-auth-card bg-taskly-error/8 text-taskly-error px-3 py-2 text-sm"
          role="alert"
        >
          {requestError}
        </p>
      )}

      <Button
        className="from-taskly-primary-strong to-taskly-action hover:from-taskly-action-hover-start hover:to-taskly-action-hover-end w-full bg-linear-to-r text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? 'Logging in…' : 'Log In'}
      </Button>

      <p className="text-taskly-text-muted text-center text-xs leading-4">
        Don&apos;t have an account?{' '}
        <Link
          className="text-taskly-brand-text focus-visible:outline-taskly-action font-semibold underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          to="/sign-up"
        >
          Sign Up
        </Link>
      </p>
    </form>
  )
}
