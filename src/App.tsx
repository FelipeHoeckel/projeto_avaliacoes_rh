import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider, useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'
import { useEffect } from 'react'

import Login from './pages/Login'
import Index from './pages/Index'
import NotFound from './pages/NotFound'
import Layout from './components/Layout'
import Cadastros from './pages/Cadastros'
import Avaliacoes from './pages/Avaliacoes'
import PDI from './pages/PDI'
import PDC from './pages/PDC'
import Relatorios from './pages/Relatorios'
import Configuracoes from './pages/Configuracoes'
import Notificacoes from './pages/Notificacoes'

const UnauthorizedRedirect = () => {
  const { toast } = useToast()

  useEffect(() => {
    toast({
      title: 'Acesso Negado',
      description: 'Você não tem permissão para acessar esta página.',
      className: 'bg-[#ea5543] text-white border-none',
    })
  }, [toast])

  return <Navigate to="/" replace />
}

const ProtectedRoute = ({
  children,
  allowedRoles,
  requiredFeatures,
}: {
  children: React.ReactNode
  allowedRoles?: string[]
  requiredFeatures?: string[]
}) => {
  const { user, profile, permissions, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#ea5543] border-t-transparent" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  const isAdmin = profile?.role === 'Admin'

  if (!isAdmin) {
    if (allowedRoles && (!profile || !allowedRoles.includes(profile.role))) {
      return <UnauthorizedRedirect />
    }

    if (requiredFeatures && requiredFeatures.length > 0) {
      const hasPermission = requiredFeatures.some((feat) => permissions[feat])
      if (!hasPermission) {
        return <UnauthorizedRedirect />
      }
    }
  }

  return <>{children}</>
}

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Index />
          </ProtectedRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/cadastros"
          element={
            <ProtectedRoute
              allowedRoles={['Admin', 'Gestor', 'RH']}
              requiredFeatures={['setores', 'colaboradores', 'descritivos']}
            >
              <Cadastros />
            </ProtectedRoute>
          }
        />
        <Route
          path="/avaliacoes"
          element={
            <ProtectedRoute
              allowedRoles={['Admin', 'Gestor', 'RH', 'Colaborador']}
              requiredFeatures={['avaliacoes']}
            >
              <Avaliacoes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pdi"
          element={
            <ProtectedRoute
              allowedRoles={['Admin', 'Gestor', 'RH', 'Colaborador']}
              requiredFeatures={['pdi']}
            >
              <PDI />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pdc"
          element={
            <ProtectedRoute
              allowedRoles={['Admin', 'Gestor', 'RH', 'Colaborador']}
              requiredFeatures={['pdc']}
            >
              <PDC />
            </ProtectedRoute>
          }
        />
        <Route
          path="/relatorios"
          element={
            <ProtectedRoute
              allowedRoles={['Admin', 'Gestor', 'RH']}
              requiredFeatures={['relatorios']}
            >
              <Relatorios />
            </ProtectedRoute>
          }
        />
        <Route
          path="/configuracoes"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Gestor', 'RH', 'Colaborador']}>
              <Configuracoes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notificacoes"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Gestor', 'RH', 'Colaborador']}>
              <Notificacoes />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

const App = () => (
  <BrowserRouter future={{ v7_startTransition: false, v7_relativeSplatPath: false }}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppRoutes />
      </TooltipProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
