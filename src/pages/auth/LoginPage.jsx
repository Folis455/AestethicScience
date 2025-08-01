import React, { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowLeft, Users, User } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { isValidEmail } from '../../utils/helpers'

export default function LoginPage() {
  const { login, isAuthenticated, userType, loading } = useAuth()
  const location = useLocation()
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    userType: 'client' // 'client' | 'trainer'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Redirigir si ya está autenticado
  if (isAuthenticated) {
    const from = location.state?.from?.pathname || (userType === 'trainer' ? '/trainer' : '/app')
    return <Navigate to={from} replace />
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // Limpiar error cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.email) {
      newErrors.email = 'El email es requerido'
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Email inválido'
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es requerida'
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)
    
    try {
      const result = await login(formData.email, formData.password, formData.userType)
      
      if (!result.success) {
        setErrors({ submit: result.error || 'Error al iniciar sesión' })
      }
    } catch (error) {
      setErrors({ submit: 'Error de conexión. Intenta nuevamente.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center p-4">
      {/* Elementos decorativos */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Botón volver */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Link 
            to="/" 
            className="inline-flex items-center space-x-2 text-dark-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Volver</span>
          </Link>
        </motion.div>

        {/* Card principal */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="card-glass p-8"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-gold">
              <span className="text-2xl font-bold text-white">AS</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              Bienvenido de vuelta
            </h1>
            <p className="text-dark-400">
              Ingresa a tu cuenta para continuar
            </p>
          </div>

          {/* Selector de tipo de usuario */}
          <div className="mb-6">
            <div className="grid grid-cols-2 gap-3 p-1 bg-dark-700/50 rounded-xl">
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, userType: 'client' }))}
                className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-lg transition-all duration-200 ${
                  formData.userType === 'client'
                    ? 'bg-primary-500 text-white shadow-gold'
                    : 'text-dark-300 hover:text-white hover:bg-dark-600'
                }`}
              >
                <User size={16} />
                <span className="font-medium">Cliente</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, userType: 'trainer' }))}
                className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-lg transition-all duration-200 ${
                  formData.userType === 'trainer'
                    ? 'bg-primary-500 text-white shadow-gold'
                    : 'text-dark-300 hover:text-white hover:bg-dark-600'
                }`}
              >
                <Users size={16} />
                <span className="font-medium">Entrenador</span>
              </button>
            </div>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-dark-300 mb-2">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-dark-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`input-primary pl-10 ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="tu@email.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-400">{errors.email}</p>
              )}
            </div>

            {/* Contraseña */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-dark-300 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-dark-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`input-primary pl-10 pr-10 ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-dark-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-400">{errors.password}</p>
              )}
            </div>

            {/* Error general */}
            {errors.submit && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                <p className="text-sm text-red-400">{errors.submit}</p>
              </div>
            )}

            {/* Botón submit */}
            <button
              type="submit"
              disabled={isSubmitting || loading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Iniciando sesión...</span>
                </div>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>

          {/* Links adicionales */}
          <div className="mt-6 text-center space-y-4">
            <Link 
              to="/register" 
              className="text-primary-500 hover:text-primary-400 transition-colors"
            >
              ¿No tienes cuenta? Regístrate aquí
            </Link>
          </div>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-dark-700/30 rounded-xl">
            <p className="text-xs text-dark-400 mb-2 text-center">Credenciales demo:</p>
            <div className="text-xs space-y-1">
              <p className="text-dark-300">
                <span className="text-primary-500">Cliente:</span> cliente@demo.com / 123456
              </p>
              <p className="text-dark-300">
                <span className="text-primary-500">Entrenador:</span> entrenador@demo.com / 123456
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
} 