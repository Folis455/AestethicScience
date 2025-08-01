import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { LoadingScreen } from '../ui/LoadingScreen'

export function AuthGuard({ children, allowedRoles = [] }) {
  const { user, isAuthenticated, loading, userType } = useAuth()
  const location = useLocation()

  // Mostrar loading mientras se verifica autenticación
  if (loading) {
    return <LoadingScreen />
  }

  // Si no está autenticado, redirigir al login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Si hay roles específicos requeridos, verificar
  if (allowedRoles.length > 0 && !allowedRoles.includes(userType)) {
    // Redirigir según el tipo de usuario
    const redirectPath = userType === 'trainer' ? '/trainer' : '/app'
    return <Navigate to={redirectPath} replace />
  }

  return children
} 