import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Dumbbell, TrendingUp, Apple, User, Users, Zap } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { cn } from '../../utils/helpers'

export function BottomNavigation() {
  const { userType } = useAuth()
  const location = useLocation()

  const clientNavItems = [
    { name: 'Inicio', href: '/app/dashboard', icon: Home },
    { name: 'Rutinas', href: '/app/workout', icon: Dumbbell },
    { name: 'Generador', href: '/app/routine-builder', icon: Zap },
    { name: 'Progreso', href: '/app/progress', icon: TrendingUp },
    { name: 'Perfil', href: '/app/profile', icon: User },
  ]

  const trainerNavItems = [
    { name: 'Inicio', href: '/trainer/dashboard', icon: Home },
    { name: 'Clientes', href: '/trainer/clients', icon: Users },
    { name: 'Rutinas', href: '/trainer/routine-builder', icon: Zap },
  ]

  const navItems = userType === 'trainer' ? trainerNavItems : clientNavItems

  return (
    <div className="bg-dark-800/80 backdrop-blur-lg border-t border-dark-700">
      <nav className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href
          
          return (
            <NavLink
              key={item.href}
              to={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-200 min-w-0 flex-1 mx-1",
                isActive ? "text-primary-500" : "text-dark-400"
              )}
            >
              {({ isActive }) => (
                <>
                  {/* Fondo activo */}
                  {isActive && (
                    <motion.div
                      layoutId="bottom-nav-active"
                      className="absolute inset-0 bg-primary-500/10 rounded-2xl border border-primary-500/20"
                      initial={false}
                      transition={{ type: "spring", damping: 30, stiffness: 300 }}
                    />
                  )}
                  
                  <div className="relative">
                    {/* Icono */}
                    <div className={cn(
                      "flex items-center justify-center w-8 h-8 rounded-xl transition-colors",
                      isActive 
                        ? "bg-primary-500/20 text-primary-500" 
                        : "text-dark-400"
                    )}>
                      <item.icon size={20} />
                    </div>
                    
                    {/* Texto */}
                    <span className={cn(
                      "text-xs font-medium mt-1 transition-colors text-center block",
                      isActive ? "text-primary-500" : "text-dark-400"
                    )}>
                      {item.name}
                    </span>
                    
                    {/* Punto activo */}
                    {isActive && (
                      <motion.div
                        className="absolute -top-1 -right-1 w-2 h-2 bg-primary-500 rounded-full"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.2 }}
                      />
                    )}
                  </div>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
} 