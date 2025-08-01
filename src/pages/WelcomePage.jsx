import React from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Dumbbell, TrendingUp, Users, Zap } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function WelcomePage() {
  const { isAuthenticated, userType } = useAuth()

  // Redirigir si ya está autenticado
  if (isAuthenticated) {
    return <Navigate to={userType === 'trainer' ? '/trainer' : '/app'} replace />
  }

  const features = [
    {
      icon: Dumbbell,
      title: 'Rutinas Personalizadas',
      description: 'Entrenamientos diseñados específicamente para tus objetivos y nivel'
    },
    {
      icon: TrendingUp,
      title: 'Seguimiento de Progreso',
      description: 'Monitorea tu evolución con gráficos detallados y métricas precisas'
    },
    {
      icon: Users,
      title: 'Asesoramiento Profesional',
      description: 'Feedback directo de entrenadores certificados y especializados'
    },
    {
      icon: Zap,
      title: 'Tecnología Avanzada',
      description: 'IA integrada para optimizar tus entrenamientos y resultados'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative min-h-screen flex flex-col">
        {/* Header */}
        <header className="w-full p-6 lg:p-8">
          <nav className="flex justify-between items-center max-w-7xl mx-auto">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-gold">
                <span className="text-xl font-bold text-white">AS</span>
              </div>
              <span className="text-2xl font-bold text-gradient">Aesthetic Science</span>
            </div>

            {/* Navegación */}
            <div className="hidden md:flex items-center space-x-6">
              <Link 
                to="/login" 
                className="text-dark-300 hover:text-white transition-colors"
              >
                Iniciar Sesión
              </Link>
              <Link 
                to="/register" 
                className="btn-primary"
              >
                Comenzar Ahora
              </Link>
            </div>
          </nav>
        </header>

        {/* Contenido principal */}
        <main className="flex-1 flex items-center justify-center px-6 lg:px-8">
          <div className="max-w-7xl mx-auto w-full">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Lado izquierdo - Contenido */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="text-center lg:text-left"
              >
                <motion.h1 
                  className="text-5xl lg:text-7xl font-bold mb-6 leading-tight"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                >
                  <span className="text-white">Transforma</span>
                  <br />
                  <span className="text-gradient">Tu Cuerpo</span>
                </motion.h1>

                <motion.p 
                  className="text-xl lg:text-2xl text-dark-300 mb-8 leading-relaxed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.8 }}
                >
                  La plataforma más avanzada para entrenamiento personalizado.
                  Rutinas inteligentes, seguimiento preciso y asesoramiento profesional.
                </motion.p>

                <motion.div 
                  className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                >
                  <Link 
                    to="/register" 
                    className="btn-primary text-lg px-8 py-4 flex items-center justify-center space-x-2 group"
                  >
                    <span>Comenzar Gratis</span>
                    <ArrowRight 
                      size={20} 
                      className="group-hover:translate-x-1 transition-transform" 
                    />
                  </Link>
                  
                  <Link 
                    to="/login" 
                    className="btn-secondary text-lg px-8 py-4"
                  >
                    Ya tengo cuenta
                  </Link>
                </motion.div>

                {/* Estadísticas */}
                <motion.div 
                  className="mt-12 grid grid-cols-3 gap-6 lg:gap-8"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.8 }}
                >
                  {[
                    { number: '1000+', label: 'Clientes Activos' },
                    { number: '95%', label: 'Tasa de Éxito' },
                    { number: '24/7', label: 'Soporte Premium' }
                  ].map((stat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-2xl lg:text-3xl font-bold text-primary-500 mb-1">
                        {stat.number}
                      </div>
                      <div className="text-sm text-dark-400">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </motion.div>
              </motion.div>

              {/* Lado derecho - Características */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
                className="space-y-6"
              >
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + index * 0.1, duration: 0.6 }}
                    className="card-glass p-6 hover:scale-105 transition-all duration-300 cursor-pointer group"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-primary-500/20 rounded-2xl flex items-center justify-center group-hover:bg-primary-500/30 transition-colors">
                        <feature.icon size={24} className="text-primary-500" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-dark-300 leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </main>

        {/* Footer minimalista */}
        <footer className="w-full p-6 text-center">
          <p className="text-dark-400">
            © 2024 Aesthetic Science. Diseñado para la excelencia.
          </p>
        </footer>
      </div>

      {/* Elementos animados flotantes */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary-500 rounded-full"
          animate={{
            y: [0, -20, 0],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute top-3/4 right-1/4 w-1 h-1 bg-primary-400 rounded-full"
          animate={{
            y: [0, -15, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        />
        <motion.div
          className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-primary-600 rounded-full"
          animate={{
            y: [0, -25, 0],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />
      </div>
    </div>
  )
} 