import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { cn } from '../../../lib/utils'
import { authMessages } from '../authMessages'
import {
  errorTextClassName,
  inputBaseClassName,
  inputDefaultClassName,
  inputErrorClassName,
  labelClassName,
} from './formStyles'

interface PasswordFieldProps {
  id: string
  label: string
  placeholder?: string
  autoComplete: string
  registration: UseFormRegisterReturn
  error?: string
  hint?: string
}

export function PasswordField({
  id,
  label,
  placeholder,
  autoComplete,
  registration,
  error,
  hint,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)
  const showHint = Boolean(hint) && !error
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy =
    [showHint ? hintId : null, error ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={isVisible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          {...registration}
          className={cn(
            inputBaseClassName,
            error ? inputErrorClassName : inputDefaultClassName,
            'pr-11',
          )}
        />
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={
            isVisible
              ? authMessages.common.hidePassword
              : authMessages.common.showPassword
          }
          aria-pressed={isVisible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-slate-500 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {showHint && (
        <p id={hintId} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={errorTextClassName}>
          {error}
        </p>
      )}
    </div>
  )
}
