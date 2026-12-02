import { useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { Button } from '../../../components/ui/atoms/Button'
import { FormField } from '../../../components/ui/molecules/FormField'
import { PasswordField } from '../../../components/ui/molecules/PasswordField'
import type { LoginValues } from '../auth.types'
import { validateEmail, validateLoginPassword } from '../auth.validation'
import { LoginRequestError, signIn } from '../authService'
import { FieldError } from './FieldError'

export function LoginForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [requestError, setRequestError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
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
      <FormField
        id="login-email"
        label="Email"
        error={
          <FieldError id="login-email-error" message={errors.email?.message} />
        }
        inputProps={{
          ...register('email', { validate: validateEmail }),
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
        registration={register('password', {
          validate: validateLoginPassword,
        })}
        showPassword={showPassword}
      />

      <div className="flex items-center justify-between gap-4">
        <label className="flex cursor-pointer items-center gap-2 text-xs leading-4 text-[#4F5F7B]">
          <input
            {...register('rememberMe')}
            className="size-3 accent-[#0052CC]"
            type="checkbox"
          />
          Remember Me
        </label>
        <button
          className="border-0 bg-transparent p-0 text-xs leading-4 font-semibold text-[#0052CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052CC]"
          type="button"
        >
          Forgot Password?
        </button>
      </div>

      {requestError && (
        <p
          className="rounded-lg bg-[#BA1A1A]/8 px-3 py-2 text-sm text-[#BA1A1A]"
          role="alert"
        >
          {requestError}
        </p>
      )}

      <Button
        className="w-full bg-gradient-to-r from-[#003D9B] to-[#0052CC] text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] hover:from-[#0648AD] hover:to-[#0C56D0]"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? 'Logging in…' : 'Log In'}
      </Button>

      <p className="text-center text-xs leading-4 text-[#64748B]">
        Don&apos;t have an account?{' '}
        <Link
          className="font-semibold text-[#001848] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052CC]"
          to="/sign-up"
        >
          Sign Up
        </Link>
      </p>
    </form>
  )
}
