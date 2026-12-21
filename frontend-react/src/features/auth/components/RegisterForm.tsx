import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Info, Loader2 } from 'lucide-react'
import { getApiErrorMessage, getApiFieldErrors } from '../../../api/errors'
import { cn } from '../../../lib/utils'
import type { UserRole } from '../../../types/auth'
import { authMessages } from '../authMessages'
import { useAuth } from '../context/authContext'
import {
  registerSchema,
  type RegisterFormValues,
} from '../schemas/authSchemas'
import { PasswordField } from './PasswordField'
import { RoleSelector } from './RoleSelector'
import {
  errorTextClassName,
  inputBaseClassName,
  inputDefaultClassName,
  inputErrorClassName,
  labelClassName,
  linkClassName,
  primaryButtonClassName,
} from './formStyles'

interface RegisterFormProps {
  initialRole: UserRole
  redirectTo: string
}

const apiFieldToFormField: Record<string, keyof RegisterFormValues> = {
  email: 'email',
  first_name: 'firstName',
  last_name: 'lastName',
  password: 'password',
  password2: 'confirmPassword',
  role: 'role',
}

export function RegisterForm({
  initialRole,
  redirectTo,
}: RegisterFormProps) {
  const { register: registerAccount } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: initialRole,
      acceptTerms: false,
    },
  })

  const selectedRole = useWatch({ control, name: 'role' }) ?? initialRole

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null)

    try {
      await registerAccount({
        email: values.email,
        password: values.password,
        first_name: values.firstName,
        last_name: values.lastName,
        role: values.role,
      })
      navigate(redirectTo, { replace: true })
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error)
      const unmappedMessages: string[] = []
      let hasFieldError = false

      for (const [apiField, message] of Object.entries(fieldErrors)) {
        const formField = apiFieldToFormField[apiField]
        if (formField) {
          setError(formField, { type: 'server', message })
          hasFieldError = true
        } else {
          unmappedMessages.push(message)
        }
      }

      if (unmappedMessages.length > 0) {
        setFormError(unmappedMessages.join(' '))
      } else if (!hasFieldError) {
        setFormError(
          getApiErrorMessage(error, authMessages.common.unexpectedError),
        )
      }
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5"
    >
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p>{formError}</p>
        </div>
      )}

      <div>
        <p id="role-label" className={labelClassName}>
          {authMessages.register.roleLabel}
        </p>
        <div className="mt-1.5">
          <RoleSelector
            value={selectedRole}
            onChange={(role) =>
              setValue('role', role, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            error={errors.role?.message}
          />
        </div>
      </div>

      {selectedRole === 'DOCTOR' && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-3 text-sm text-blue-800"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
            aria-hidden="true"
          />
          <p>{authMessages.register.doctorNotice}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className={labelClassName}>
            {authMessages.register.firstNameLabel}
          </label>
          <input
            id="firstName"
            type="text"
            autoComplete="given-name"
            placeholder={authMessages.register.firstNamePlaceholder}
            aria-invalid={errors.firstName ? 'true' : 'false'}
            aria-describedby={
              errors.firstName ? 'firstName-error' : undefined
            }
            {...register('firstName')}
            className={cn(
              inputBaseClassName,
              errors.firstName
                ? inputErrorClassName
                : inputDefaultClassName,
              'mt-1.5',
            )}
          />
          {errors.firstName && (
            <p id="firstName-error" className={errorTextClassName}>
              {errors.firstName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="lastName" className={labelClassName}>
            {authMessages.register.lastNameLabel}
          </label>
          <input
            id="lastName"
            type="text"
            autoComplete="family-name"
            placeholder={authMessages.register.lastNamePlaceholder}
            aria-invalid={errors.lastName ? 'true' : 'false'}
            aria-describedby={errors.lastName ? 'lastName-error' : undefined}
            {...register('lastName')}
            className={cn(
              inputBaseClassName,
              errors.lastName ? inputErrorClassName : inputDefaultClassName,
              'mt-1.5',
            )}
          />
          {errors.lastName && (
            <p id="lastName-error" className={errorTextClassName}>
              {errors.lastName.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="email" className={labelClassName}>
          {authMessages.common.emailLabel}
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder={authMessages.common.emailPlaceholder}
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'email-error' : undefined}
          {...register('email')}
          className={cn(
            inputBaseClassName,
            errors.email ? inputErrorClassName : inputDefaultClassName,
            'mt-1.5',
          )}
        />
        {errors.email && (
          <p id="email-error" className={errorTextClassName}>
            {errors.email.message}
          </p>
        )}
      </div>

      <PasswordField
        id="password"
        label={authMessages.common.passwordLabel}
        placeholder={authMessages.common.passwordPlaceholder}
        autoComplete="new-password"
        hint={authMessages.register.passwordHint}
        error={errors.password?.message}
        registration={register('password')}
      />

      <PasswordField
        id="confirmPassword"
        label={authMessages.register.confirmPasswordLabel}
        placeholder={authMessages.register.confirmPasswordPlaceholder}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        registration={register('confirmPassword')}
      />

      <div>
        <div className="flex items-start gap-2.5">
          <input
            id="acceptTerms"
            type="checkbox"
            aria-invalid={errors.acceptTerms ? 'true' : 'false'}
            aria-describedby={
              errors.acceptTerms ? 'acceptTerms-error' : undefined
            }
            {...register('acceptTerms')}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <label
            htmlFor="acceptTerms"
            className="text-sm leading-5 text-slate-600"
          >
            {authMessages.register.acceptTerms}
          </label>
        </div>
        {errors.acceptTerms && (
          <p id="acceptTerms-error" className={errorTextClassName}>
            {errors.acceptTerms.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={primaryButtonClassName}
      >
        {isSubmitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {isSubmitting
          ? authMessages.register.submitting
          : authMessages.register.submit}
      </button>

      <p className="text-center text-sm text-slate-600">
        {authMessages.register.haveAccount}{' '}
        <Link to="/login" className={linkClassName}>
          {authMessages.register.signIn}
        </Link>
      </p>
    </form>
  )
}
