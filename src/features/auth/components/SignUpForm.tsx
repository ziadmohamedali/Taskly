import { useEffect, useState } from 'react'
import { useForm, useWatch, type SubmitHandler } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { Button } from '../../../components/ui/atoms/Button'
import { Input } from '../../../components/ui/atoms/Input'
import { Label } from '../../../components/ui/atoms/Label'
import { FormField } from '../../../components/ui/molecules/FormField'
import { PasswordField } from '../../../components/ui/molecules/PasswordField'
import type { RegistrationValues } from '../auth.types'
import {
  passwordRequirementStatus,
  validateEmail,
  validateName,
  validatePassword,
} from '../auth.validation'
import { RegistrationRequestError, signUp } from '../authService'
import { FieldError } from './FieldError'

export function SignUpForm() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [requestError, setRequestError] = useState('')
  const {
    register,
    handleSubmit,
    control,
    trigger,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<RegistrationValues>({
    defaultValues: {
      name: '',
      email: '',
      jobTitle: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })
  const password = useWatch({ control, name: 'password' })
  const requirements = passwordRequirementStatus(password)

  useEffect(() => {
    if (touchedFields.confirmPassword) {
      void trigger('confirmPassword')
    }
  }, [password, touchedFields.confirmPassword, trigger])

  const onSubmit: SubmitHandler<RegistrationValues> = async (values) => {
    setRequestError('')

    try {
      await signUp({
        email: values.email,
        password: values.password,
        name: values.name,
        jobTitle: values.jobTitle,
      })
      navigate('/login', { replace: true })
    } catch (error) {
      setRequestError(
        error instanceof RegistrationRequestError
          ? error.message
          : "We couldn't create your account. Please try again.",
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
        id="signup-name"
        label="Name"
        hint="3-50 characters, letters only."
        error={
          <FieldError id="signup-name-error" message={errors.name?.message} />
        }
        inputProps={{
          ...register('name', { validate: validateName }),
          'aria-describedby': errors.name
            ? 'signup-name-hint signup-name-error'
            : 'signup-name-hint',
          'aria-invalid': Boolean(errors.name),
          autoComplete: 'name',
          maxLength: 100,
          placeholder: 'Enter your full name',
          type: 'text',
        }}
      />

      <FormField
        id="signup-email"
        label="Email"
        error={
          <FieldError id="signup-email-error" message={errors.email?.message} />
        }
        inputProps={{
          ...register('email', { validate: validateEmail }),
          'aria-describedby': errors.email ? 'signup-email-error' : undefined,
          'aria-invalid': Boolean(errors.email),
          autoComplete: 'email',
          placeholder: 'yourname@company.com',
          type: 'email',
        }}
      />

      <div>
        <Label htmlFor="signup-job-title">JOB TITLE (OPTIONAL)</Label>
        <Input
          {...register('jobTitle')}
          autoComplete="organization-title"
          id="signup-job-title"
          placeholder="e.g. Project Manager"
          type="text"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 min-[640px]:grid-cols-2">
        <PasswordField
          ariaDescribedBy={
            errors.password
              ? 'signup-password-help signup-password-error'
              : 'signup-password-help'
          }
          ariaInvalid={Boolean(errors.password)}
          error={
            <FieldError
              id="signup-password-error"
              message={errors.password?.message}
            />
          }
          id="signup-password"
          label="Password"
          onToggleVisibility={() => setShowPassword((visible) => !visible)}
          placeholder="Password"
          registration={register('password', { validate: validatePassword })}
          showPassword={showPassword}
        />
        <PasswordField
          ariaDescribedBy={
            errors.confirmPassword ? 'signup-confirm-password-error' : undefined
          }
          ariaInvalid={Boolean(errors.confirmPassword)}
          error={
            <FieldError
              id="signup-confirm-password-error"
              message={errors.confirmPassword?.message}
            />
          }
          id="signup-confirm-password"
          label="Confirm Password"
          onToggleVisibility={() => setShowPassword((visible) => !visible)}
          placeholder="Repeat your password"
          registration={register('confirmPassword', {
            validate: (value, values) => {
              if (!value) return 'Please confirm your password.'
              return value === values.password || 'Passwords do not match.'
            },
          })}
          showPassword={showPassword}
        />
      </div>

      <ul
        aria-label="Password requirements"
        className="space-y-2 rounded-lg bg-[#E8EDFF] px-4 py-4 text-xs leading-4 text-[#4F5F7B]"
        id="signup-password-help"
      >
        {[
          ['length', 'At least 8 characters'],
          ['letterAndNumber', 'One uppercase, lowercase, and digit'],
          ['specialCharacter', 'One special character'],
        ].map(([key, text]) => {
          const complete = requirements[key as keyof typeof requirements]
          return (
            <li className="flex items-center gap-2" key={key}>
              <span
                aria-hidden="true"
                className={`grid size-3 place-items-center rounded-full border text-[8px] font-bold ${
                  complete
                    ? 'border-[#4B9A7A] text-[#247761]'
                    : 'border-[#94A3B8]'
                }`}
              >
                {complete ? '✓' : ''}
              </span>
              {text}
            </li>
          )
        })}
      </ul>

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
        {isSubmitting ? 'Creating account…' : 'Create Account'}
      </Button>

      <p className="text-center text-xs leading-4 text-[#64748B]">
        Already have an account?{' '}
        <Link
          className="font-semibold text-[#001848] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052CC]"
          to="/login"
        >
          Log in
        </Link>
      </p>
    </form>
  )
}
