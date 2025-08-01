import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AppLayout } from './components/layout/AppLayout'
import { AuthGuard } from './components/auth/AuthGuard'
import { LoadingScreen } from './components/ui/LoadingScreen'
import { initializeDefaultData } from './utils/storage'

// Pages - Lazy loading para mejor performance
const WelcomePage = React.lazy(() => import('./pages/WelcomePage'))
const LoginPage = React.lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage = React.lazy(() => import('./pages/auth/RegisterPage'))
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'))
const WorkoutPage = React.lazy(() => import('./pages/WorkoutPage'))
const ProgressPage = React.lazy(() => import('./pages/ProgressPage'))
const NutritionPage = React.lazy(() => import('./pages/NutritionPage'))
const ProfilePage = React.lazy(() => import('./pages/ProfilePage'))
const TrainerDashboard = React.lazy(() => import('./pages/trainer/TrainerDashboard'))
const ClientsPage = React.lazy(() => import('./pages/trainer/ClientsPage'))
const RoutineBuilderPage = React.lazy(() => import('./pages/RoutineBuilderPage'))

function App() {
  // Inicializar datos al cargar la app
  useEffect(() => {
    initializeDefaultData()
  }, [])

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      <AuthProvider>
        <React.Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/" element={<WelcomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* Rutas protegidas - Cliente */}
            <Route 
              path="/app/*" 
              element={
                <AuthGuard allowedRoles={['client']}>
                  <AppLayout>
                    <Routes>
                      <Route index element={<Navigate to="dashboard" replace />} />
                      <Route path="dashboard" element={<DashboardPage />} />
                      <Route path="workout" element={<WorkoutPage />} />
                      <Route path="routine-builder" element={<RoutineBuilderPage />} />
                      <Route path="progress" element={<ProgressPage />} />
                      <Route path="nutrition" element={<NutritionPage />} />
                      <Route path="profile" element={<ProfilePage />} />
                    </Routes>
                  </AppLayout>
                </AuthGuard>
              } 
            />
            
            {/* Rutas protegidas - Entrenador */}
            <Route 
              path="/trainer/*" 
              element={
                <AuthGuard allowedRoles={['trainer']}>
                  <AppLayout>
                    <Routes>
                      <Route index element={<Navigate to="dashboard" replace />} />
                      <Route path="dashboard" element={<TrainerDashboard />} />
                      <Route path="clients" element={<ClientsPage />} />
                      <Route path="routine-builder" element={<RoutineBuilderPage />} />
                    </Routes>
                  </AppLayout>
                </AuthGuard>
              } 
            />
            
            {/* Ruta 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </React.Suspense>
      </AuthProvider>
    </div>
  )
}

export default App 