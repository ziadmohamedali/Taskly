import { z } from 'zod'

const namePattern = /^\p{L}[\p{L}\p{M}]*(?: [\p{L}][\p{L}\p{M}]*)*$/u

const nameSchema = z
  .string()
  .refine((value) => value.trim().length > 0, { message: 'Name is required.' })
  .refine((value) => Array.from(value.normalize('NFC')).length >= 3, {
    message: 'Name must be at least 3 characters.',
  })
  .refine((value) => Array.from(value.normalize('NFC')).length <= 50, {
    message: 'Name must be no more than 50 characters.',
  })
  .regex(namePattern, {
    message: 'Use letters only, with single spaces between words.',
  })

const emailSchema = z
  .string()
  .min(1, 'Email is required.')
  .email('Enter a valid email address.')

const passwordSchema = z
  .string()
  .min(1, 'Password is required.')
  .refine((value) => Array.from(value).length >= 8, {
    message: 'Password must be at least 8 characters.',
  })
  .refine((value) => Array.from(value).length <= 64, {
    message: 'Password must be no more than 64 characters.',
  })
  .refine((value) => !/\s/u.test(value), {
    message: 'Password cannot contain whitespace.',
  })
  .refine((value) => /\p{Lu}/u.test(value), {
    message: 'Password must include an uppercase letter.',
  })
  .refine((value) => /\p{Ll}/u.test(value), {
    message: 'Password must include a lowercase letter.',
  })
  .refine((value) => /\p{N}/u.test(value), {
    message: 'Password must include a number.',
  })
  .refine((value) => /[\p{P}\p{S}]/u.test(value), {
    message: 'Password must include a special character.',
  })

const confirmPasswordSchema = z.string().min(1, 'Please confirm your password.')

function requireMatchingPasswords(
  values: { password: string; confirmPassword: string },
  context: z.RefinementCtx,
) {
  if (values.confirmPassword !== values.password) {
    context.addIssue({
      code: 'custom',
      message: 'Passwords do not match.',
      path: ['confirmPassword'],
    })
  }
}

function firstIssue(schema: z.ZodType<string>, value: string): true | string {
  const result = schema.safeParse(value)
  return result.success
    ? true
    : (result.error.issues[0]?.message ?? 'Invalid value.')
}

export function validateName(value: string) {
  return firstIssue(nameSchema, value)
}

export function validateEmail(value: string) {
  return firstIssue(emailSchema, value)
}

export function validatePassword(value: string) {
  return firstIssue(passwordSchema, value)
}

export function validateLoginPassword(value: string) {
  return value.length > 0 ? true : 'Password is required.'
}

export const registrationSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    jobTitle: z.string(),
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .superRefine(requireMatchingPasswords)

export const forgotPasswordSchema = z.object({ email: emailSchema })

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .superRefine(requireMatchingPasswords)

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.'),
  rememberMe: z.boolean(),
})

export function passwordRequirementStatus(password: string) {
  return {
    length: Array.from(password).length >= 8,
    letterAndNumber:
      /\p{Lu}/u.test(password) &&
      /\p{Ll}/u.test(password) &&
      /\p{N}/u.test(password),
    specialCharacter: /[\p{P}\p{S}]/u.test(password),
  }
}
