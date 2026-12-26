import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch, type SubmitHandler } from 'react-hook-form'
import { Button } from '../../../components/ui/atoms/Button'
import { PasswordField } from '../../../components/ui/molecules/PasswordField'
import { resetPasswordSchema } from '../schemas/auth.schema'
import {
  RecoveryRequestError,
  updatePassword,
} from '../services/recovery.service'
import type { ResetPasswordValues } from '../types/auth.types'
import { BackToLoginLink } from './BackToLoginLink'
import { FieldError } from './FieldError'
import { FormAlert } from './FormAlert'
import { PasswordRequirements } from './PasswordRequirements'

interface ResetPasswordFormProps {
  accessToken: string
  onSuccess: () => void
}

export function ResetPasswordForm({
  accessToken,
  onSuccess,
}: ResetPasswordFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [requestError, setRequestError] = useState('')
  const {
    register,
    handleSubmit,
    control,
    trigger,
    formState: { errors, isSubmitting, touchedFields },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })
  const password = useWatch({ control, name: 'password' })

  useEffect(() => {
    if (touchedFields.confirmPassword) void trigger('confirmPassword')
  }, [password, touchedFields.confirmPassword, trigger])

  const onSubmit: SubmitHandler<ResetPasswordValues> = async (values) => {
    setRequestError('')
    try {
      await updatePassword(values.password, accessToken)
      onSuccess()
    } catch (error) {
      setRequestError(
        error instanceof RecoveryRequestError
          ? error.message
          : "We couldn't update your password. Please try again.",
      )
    }
  }

  return (
    <form
      className="space-y-6"
      noValidate
      onSubmit={(event) => {
        // Submits that arrive while a request is running must not send a second one.
        if (isSubmitting) {
          event.preventDefault()
          return
        }
        void handleSubmit(onSubmit)(event)
      }}
    >
      <PasswordField
        ariaDescribedBy={
          errors.password
            ? 'reset-password-help reset-password-error'
            : 'reset-password-help'
        }
        ariaInvalid={Boolean(errors.password)}
        error={
          <FieldError
            id="reset-password-error"
            message={errors.password?.message}
          />
        }
        id="reset-password"
        label="New Password"
        onToggleVisibility={() => setShowPassword((visible) => !visible)}
        placeholder="Enter your new password"
        registration={register('password')}
        showPassword={showPassword}
      />
      <PasswordField
        ariaDescribedBy={
          errors.confirmPassword ? 'reset-confirm-password-error' : undefined
        }
        ariaInvalid={Boolean(errors.confirmPassword)}
        error={
          <FieldError
            id="reset-confirm-password-error"
            message={errors.confirmPassword?.message}
          />
        }
        id="reset-confirm-password"
        label="Confirm Password"
        onToggleVisibility={() => setShowConfirmPassword((visible) => !visible)}
        placeholder="Repeat your new password"
        registration={register('confirmPassword')}
        showPassword={showConfirmPassword}
      />

      <PasswordRequirements id="reset-password-help" password={password} />

      <FormAlert message={requestError} />

      <Button
        className="w-full text-base"
        disabled={isSubmitting}
        type="submit"
        variant="gradient"
      >
        {isSubmitting ? 'Updating password…' : 'Update Password'}
      </Button>

      <BackToLoginLink />
    </form>
  )
}
