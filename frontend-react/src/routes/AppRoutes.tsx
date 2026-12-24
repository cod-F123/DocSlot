import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { LandingPage } from '../components/landing/LandingPage'
import { AppointmentConfirmationPage } from '../features/appointments/pages/AppointmentConfirmationPage'
import { AppointmentSuccessPage } from '../features/appointments/pages/AppointmentSuccessPage'
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import { AccountLayout } from '../features/dashboard/components/AccountLayout'
import { PatientAppointmentsPage } from '../features/dashboard/pages/PatientAppointmentsPage'
import { PatientDashboardPage } from '../features/dashboard/pages/PatientDashboardPage'
import { ProfileSettingsPage } from '../features/dashboard/pages/ProfileSettingsPage'
import { DoctorLayout } from '../features/doctor/components/DoctorLayout'
import { DoctorAppointmentsPage } from '../features/doctor/pages/DoctorAppointmentsPage'
import { DoctorDashboardPage } from '../features/doctor/pages/DoctorDashboardPage'
import { DoctorProfilePage as DoctorAccountProfilePage } from '../features/doctor/pages/DoctorProfilePage'
import { DoctorSchedulePage } from '../features/doctor/pages/DoctorSchedulePage'
import { DoctorProfilePage } from '../features/doctors/pages/DoctorProfilePage'
import { DoctorsPage } from '../features/doctors/pages/DoctorsPage'
import { NotFoundPage } from './NotFoundPage'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<AppLayout />}>
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/doctors/:id" element={<DoctorProfilePage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/appointments/confirm"
            element={<AppointmentConfirmationPage />}
          />
          <Route
            path="/appointments/success"
            element={<AppointmentSuccessPage />}
          />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AccountLayout />}>
          <Route path="/dashboard" element={<PatientDashboardPage />} />
          <Route path="/appointments" element={<PatientAppointmentsPage />} />
          <Route path="/account/profile" element={<ProfileSettingsPage />} />
        </Route>
      </Route>
      <Route
        element={
          <ProtectedRoute allowedRoles={['DOCTOR']} redirectTo="/dashboard" />
        }
      >
        <Route element={<DoctorLayout />}>
          <Route
            path="/doctor"
            element={<Navigate to="/doctor/dashboard" replace />}
          />
          <Route path="/doctor/dashboard" element={<DoctorDashboardPage />} />
          <Route
            path="/doctor/appointments"
            element={<DoctorAppointmentsPage />}
          />
          <Route path="/doctor/schedule" element={<DoctorSchedulePage />} />
          <Route
            path="/doctor/profile"
            element={<DoctorAccountProfilePage />}
          />
        </Route>
      </Route>
    </Routes>
  )
}
