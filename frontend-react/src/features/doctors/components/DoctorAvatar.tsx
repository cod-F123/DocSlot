import { useState } from 'react'
import { cn } from '../../../lib/utils'

interface DoctorAvatarProps {
  name: string
  src: string | null
  className?: string
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return 'DR'
  }

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

/**
 * Doctor avatar with a graceful initials fallback when the image is missing or
 * fails to load.
 */
export function DoctorAvatar({ name, src, className }: DoctorAvatarProps) {
  const [hasError, setHasError] = useState(false)

  return (
    <span
      className={cn(
        'flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-600',
        className,
      )}
    >
      {src && !hasError ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  )
}
