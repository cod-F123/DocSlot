import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { LandingPage } from '../components/landing/LandingPage'
import { AppointmentsPage } from '../features/appointments/pages/AppointmentsPage'
import { AppointmentConfirmationPage } from '../features/appointments/pages/AppointmentConfirmationPage'
import { AppointmentSuccessPage } from '../features/appointments/pages/AppointmentSuccessPage'
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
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
          <Route path="/appointments" element={<AppointmentsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
