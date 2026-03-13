import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Player from './pages/Player'
import Pricing from './pages/Pricing'
import AuthGuard from './components/AuthGuard'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1a0d35',
            color: '#f5f3ff',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route
          path="/onboarding"
          element={<AuthGuard><Onboarding /></AuthGuard>}
        />
        <Route
          path="/dashboard"
          element={<AuthGuard><Dashboard /></AuthGuard>}
        />
        <Route
          path="/stories/:id"
          element={<AuthGuard><Player /></AuthGuard>}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
