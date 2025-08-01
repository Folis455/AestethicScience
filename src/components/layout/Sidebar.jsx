import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Home, 
  Dumbbell, 
  TrendingUp, 
  Apple, 
  User, 
  Settings,
  Users,
  Calendar,
  Award,
  X,
  Zap
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { cn } from '../../utils/helpers'

export function Sidebar({ mobile, onClose }) {
  const { user, userType } = useAuth()
  const location = useLocation()

  const clientNavItems = [
    {
      name: 'Dashboard',
      href: '/app/dashboard',
      icon: Home,
      description: 'Vista general de tu progreso'
    },
    {
      name: 'Entrenamientos',
      href: '/app/workout',
      icon: Dumbbell,
      description: 'Rutinas y ejercicios'
    },
    {
      name: 'Generador de Rutinas',
      href: '/app/routine-builder',
      icon: Zap,
      description: 'Crea rutinas personalizadas'
    },
    {
      name: 'Progreso',
      href: '/app/progress',
      icon: TrendingUp,
      description: 'Medidas y estadísticas'
    },
    {
      name: 'Nutrición',
      href: '/app/nutrition',
      icon: Apple,
      description: 'Seguimiento nutricional'
    },
    {
      name: 'Perfil',
      href: '/app/profile',
      icon: User,
      description: 'Configuración personal'
    },
  ]

  const trainerNavItems = [
    {
      name: 'Dashboard',
      href: '/trainer/dashboard',
      icon: Home,
      description: 'Vista general de clientes'
    },
    {
      name: 'Clientes',
      href: '/trainer/clients',
      icon: Users,
      description: 'Gestionar asesorados'
    },
    {
      name: 'Generador de Rutinas',
      href: '/trainer/routine-builder',
      icon: Zap,
      description: 'Crear rutinas para clientes'
    },
  ]

  const navItems = userType === 'trainer' ? trainerNavItems : clientNavItems

  const NavItem = ({ item }) => {
    const isActive = location.pathname === item.href
    
    return (
      <NavLink
        to={item.href}
                          onClick={mobile ? onClose : undefined}
        className={({ isActive }) => cn(
          "group flex items-center px-4 py-3 rounded-2xl transition-all duration-200 mx-3 mb-2 relative overflow-hidden",
          isActive 
            ? "bg-primary-500/10 text-primary-500 border border-primary-500/20" 
            : "text-dark-300 hover:text-white hover:bg-dark-700/50"
        )}
      >
        {({ isActive }) => (
          <>
            {/* Fondo animado para elemento activo */}
            {isActive && (
              <motion.div
                layoutId="sidebar-active-bg"
                className="absolute inset-0 bg-primary-500/5 rounded-2xl"
                initial={false}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
              />
            )}
            
            <div className="relative flex items-center w-full">
              <div className={cn(
                "flex items-center justify-center w-10 h-10 rounded-xl transition-colors mr-3",
                isActive 
                  ? "bg-primary-500/20 text-primary-500" 
                  : "bg-dark-700/50 text-dark-400 group-hover:bg-dark-600 group-hover:text-white"
              )}>
                <item.icon size={20} />
              </div>
              
              <div className="flex-1">
                <div className={cn(
                  "font-medium transition-colors",
                  isActive ? "text-primary-500" : "text-white"
                )}>
                  {item.name}
                </div>
                <div className="text-xs text-dark-400 mt-0.5">
                  {item.description}
                </div>
              </div>
              
              {/* Indicador activo */}
              {isActive && (
                <motion.div
                  className="w-1 h-8 bg-primary-500 rounded-full ml-2"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.2 }}
                />
              )}
            </div>
          </>
        )}
      </NavLink>
    )
  }

  return (
    <div className="w-80 bg-dark-800/50 backdrop-blur-lg border-r border-dark-700 flex flex-col h-full">
      {/* Header del sidebar */}
      <div className="p-6 border-b border-dark-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-gold">
              <span className="text-lg font-bold text-white">AS</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Aesthetic Science</h2>
              <p className="text-sm text-dark-400">
                {userType === 'trainer' ? 'Panel Entrenador' : 'Dashboard Cliente'}
              </p>
            </div>
          </div>
          
          {mobile && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-dark-400 hover:text-white hover:bg-dark-700 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Perfil del usuario */}
      <div className="p-4 border-b border-dark-700">
        <div className="flex items-center space-x-3 p-3 rounded-2xl bg-dark-700/30">
          <img
            src={user?.avatar}
            alt={user?.name}
            className="w-12 h-12 rounded-xl object-cover"
          />
          <div className="flex-1">
            <h3 className="font-semibold text-white">{user?.name}</h3>
            <p className="text-sm text-dark-400">
              {userType === 'trainer' ? 'Entrenador Premium' : 'Cliente Premium'}
            </p>
          </div>
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
        </div>
      </div>

      {/* Navegación principal */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <div className="px-3 mb-4">
          <h3 className="text-xs font-semibold text-dark-400 uppercase tracking-wider mb-3">
            Navegación
          </h3>
          
          <div className="space-y-1">
            {navItems.map((item) => (
              <NavItem key={item.href} item={item} />
            ))}
          </div>
        </div>

        {/* Estadísticas rápidas para clientes */}
        {userType === 'client' && (
          <div className="px-3 mb-4">
            <h3 className="text-xs font-semibold text-dark-400 uppercase tracking-wider mb-3 px-4">
              Esta Semana
            </h3>
            
            <div className="mx-3 p-4 rounded-2xl bg-gradient-to-r from-primary-500/10 to-primary-600/10 border border-primary-500/20">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-dark-300">Entrenamientos</span>
                <Award size={16} className="text-primary-500" />
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold text-primary-500">4</span>
                <span className="text-sm text-dark-400">de 5</span>
              </div>
              <div className="mt-2 w-full bg-dark-600 rounded-full h-2">
                <div className="bg-primary-500 h-2 rounded-full w-4/5" />
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Footer del sidebar */}
      <div className="p-4 border-t border-dark-700">
        <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-dark-300 hover:text-white hover:bg-dark-700/50 transition-colors">
          <Settings size={20} />
          <span>Configuración</span>
        </button>
      </div>
    </div>
  )
} 