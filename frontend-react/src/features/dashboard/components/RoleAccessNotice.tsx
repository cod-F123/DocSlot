import { Link } from 'react-router-dom'
import { Info, LogOut } from 'lucide-react'
import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from '../../doctors/components/doctorStyles'
import { dashboardMessages } from '../dashboardMessages'

interface RoleAccessNoticeProps {
  role: string | null
  onSignOut: () => void
}

export function RoleAccessNotice({ role, onSignOut }: RoleAccessNoticeProps) {
  const isDoctor = role === 'DOCTOR'

  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <Info className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
        {isDoctor
          ? dashboardMessages.roleNotice.doctorTitle
          : dashboardMessages.roleNotice.genericTitle}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
        {isDoctor
          ? dashboardMessages.roleNotice.doctorDescription
          : dashboardMessages.roleNotice.genericDescription}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/doctors" className={primaryButtonClassName}>
          {dashboardMessages.roleNotice.browseDoctors}
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className={secondaryButtonClassName}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {dashboardMessages.navigation.signOut}
        </button>
      </div>
    </section>
  )
}
