import { lazy } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FarmProvider } from '../context/FarmContext'
import Shell from '../components/layout/Shell'
import Auth from '../pages/auth/Auth'
import Dashboard from '../pages/dashboard/Dashboard'
const Milk = lazy(() => import('../pages/milk/Milk'))
const Cows = lazy(() => import('../pages/cows/Cows'))
const CowDetails = lazy(() => import('../pages/cows/CowDetails'))
const Pregnancy = lazy(() => import('../pages/pregnancy/Pregnancy'))
const PregnancyDetails = lazy(() => import('../pages/pregnancy/PregnancyDetails'))
const Notifications = lazy(() => import('../pages/notifications/Notifications'))
const Reports = lazy(() => import('../pages/reports/Reports'))
const Settings = lazy(() => import('../pages/settings/Settings'))
function Protected() {
  const { id } = useAuth(),
    location = useLocation()
  return id ? (
    <FarmProvider key={id}>
      <Shell />
    </FarmProvider>
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  )
}
export default function AppRoutes() {
  return (
    <Routes>
      {Object.entries({
        login: 'login',
        register: 'register',
        'forgot-password': 'forgot',
        'reset-password': 'reset',
      }).map(([path, mode]) => (
        <Route key={path} path={path} element={<Auth key={mode} mode={mode} />} />
      ))}
      <Route element={<Protected />}>
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Navigate to="/" replace />} />
        <Route path="milk/:id?" element={<Milk />} />
        <Route path="cows" element={<Cows />} />
        <Route path="cows/:id" element={<CowDetails />} />
        <Route path="pregnancy" element={<Pregnancy />} />
        <Route path="pregnancy/:id" element={<PregnancyDetails />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="profile" element={<Settings profileOnly />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
