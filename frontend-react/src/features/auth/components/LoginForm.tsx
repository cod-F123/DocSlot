import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { AlertCircle, Loader2 } from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import {
  getRememberedEmail,
  setRememberedEmail,
} from '../../../lib/authStorage'
import { cn } from '../../../lib/utils'
import { authMessages } from '../authMessages'
import { useAuth } from '../context/authContext'
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas'
import { PasswordField } from './PasswordField'
import {
  errorTextClassName,
  inputBaseClassName,
  inputDefaultClassName,
  inputErrorClassName,
  labelClassName,
  linkClassName,
  primaryButtonClassName,
} from './formStyles'

interface LoginFormProps {
  redirectTo: string
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const [rememberedEmail] = useState(getRememberedEmail)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: rememberedEmail,
      password: '',
      rememberMe: rememberedEmail.length > 0,
    },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null)

    try {
      await login({ email: values.email, password: values.password })
      setRememberedEmail(values.rememberMe ? values.email : null)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setFormError(authMessages.login.invalidCredentials)
      } else {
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
        <label htmlFor="email" className={labelClassName}>
          {authMessages.common.emailLabel}
        </label>
        <input
          id="email"
          type="email"
          autoFocus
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
        autoComplete="current-password"
        error={errors.password?.message}
        registration={register('password')}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor="rememberMe"
          className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600"
        >
          <input
            id="rememberMe"
            type="checkbox"
            {...register('rememberMe')}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          {authMessages.login.rememberMe}
        </label>

        <Link to="/forgot-password" className={cn('text-sm', linkClassName)}>
          {authMessages.login.forgotPassword}
        </Link>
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
          ? authMessages.login.submitting
          : authMessages.login.submit}
      </button>

      <p className="text-center text-sm text-slate-600">
        {authMessages.login.noAccount}{' '}
        <Link to="/register" className={linkClassName}>
          {authMessages.login.signUp}
        </Link>
      </p>
    </form>
  )
}
