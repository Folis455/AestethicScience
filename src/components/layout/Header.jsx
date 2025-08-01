import React, { useState } from 'react'
import { Menu, Bell, Search, Settings, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'
import { formatTimeAgo } from '../../utils/helpers'

export function Header({ onMenuClick }) {
  const { user, logout } = useAuth()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  // Mock notifications
  const notifications = [
    {
      id: 1,
      type: 'workout',
      title: 'Rutina completada',
      message: 'Has terminado tu entrenamiento de pecho y tríceps',
      time: new Date(Date.now() - 30 * 60 * 1000),
      read: false,
    },
    {
      id: 2,
      type: 'feedback',
      title: 'Nuevo feedback',
      message: 'Tu entrenador ha revisado tu progreso semanal',
      time: new Date(Date.now() - 2 * 60 * 60 * 1000),
      read: false,
    },
    {
      id: 3,
      type: 'achievement',
      title: '¡Nuevo logro!',
      message: 'Has entrenado 5 días consecutivos',
      time: new Date(Date.now() - 24 * 60 * 60 * 1000),
      read: true,
    },
  ]

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <header className="bg-dark-800/50 backdrop-blur-lg border-b border-dark-700 px-4 py-3 relative z-50">
      <div className="flex items-center justify-between">
        {/* Lado izquierdo */}
        <div className="flex items-center space-x-4">
          {/* Botón menú móvil */}
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-dark-300 hover:text-white hover:bg-dark-700 transition-colors"
          >
            <Menu size={20} />
          </button>

          {/* Logo y título */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold text-white">AS</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-white">Aesthetic Science</h1>
              <p className="text-xs text-dark-400">Entrenamiento Premium</p>
            </div>
          </div>
        </div>

        {/* Lado derecho */}
        <div className="flex items-center space-x-2">
          {/* Buscador */}
          <div className="hidden md:flex items-center bg-dark-700/50 rounded-xl px-3 py-2 space-x-2">
            <Search size={16} className="text-dark-400" />
            <input
              type="text"
              placeholder="Buscar ejercicios, rutinas..."
              className="bg-transparent text-sm text-white placeholder-dark-400 border-0 outline-none w-48"
            />
          </div>

          {/* Notificaciones */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-xl text-dark-300 hover:text-white hover:bg-dark-700 transition-colors"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown de notificaciones con portal */}
            <AnimatePresence>
              {showNotifications && (
                <div className="fixed inset-0 z-[99999]">
                  <div 
                    className="fixed inset-0 bg-transparent" 
                    onClick={() => setShowNotifications(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute w-80 bg-dark-800 border border-dark-700 rounded-2xl shadow-premium"
                    style={{
                      top: '60px',
                      right: '16px'
                    }}
                  >
                    <div className="p-4 border-b border-dark-700">
                      <h3 className="text-lg font-semibold text-white">Notificaciones</h3>
                    </div>
                    
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 border-b border-dark-700 hover:bg-dark-700/50 transition-colors cursor-pointer ${
                            !notification.read ? 'bg-primary-500/5' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="text-sm font-medium text-white mb-1">
                                {notification.title}
                              </h4>
                              <p className="text-sm text-dark-300 mb-2">
                                {notification.message}
                              </p>
                              <span className="text-xs text-dark-400">
                                {formatTimeAgo(notification.time)}
                              </span>
                            </div>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-primary-500 rounded-full ml-2 mt-1" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="p-4">
                      <button className="w-full text-sm text-primary-500 hover:text-primary-400 transition-colors">
                        Ver todas las notificaciones
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Perfil de usuario */}
          <div className="relative">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center space-x-2 p-2 rounded-xl text-dark-300 hover:text-white hover:bg-dark-700 transition-colors"
            >
              <img
                src={user?.avatar}
                alt={user?.name}
                className="w-8 h-8 rounded-lg object-cover"
              />
              <span className="hidden sm:block text-sm font-medium text-white">
                {user?.name}
              </span>
              <ChevronDown size={16} />
            </button>

            {/* Dropdown de perfil con portal */}
            <AnimatePresence>
              {showProfile && (
                <div className="fixed inset-0 z-[99999]">
                  <div 
                    className="fixed inset-0 bg-transparent" 
                    onClick={() => setShowProfile(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute w-64 bg-dark-800 border border-dark-700 rounded-2xl shadow-premium"
                    style={{
                      top: '60px',
                      right: '16px'
                    }}
                  >
                    <div className="p-4 border-b border-dark-700">
                      <div className="flex items-center space-x-3">
                        <img
                          src={user?.avatar}
                          alt={user?.name}
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-white">{user?.name}</h3>
                          <p className="text-sm text-dark-400">{user?.email}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-2">
                      <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-dark-300 hover:text-white hover:bg-dark-700 transition-colors">
                        <Settings size={16} />
                        <span>Configuración</span>
                      </button>
                    </div>
                    
                    <div className="p-2 border-t border-dark-700">
                      <button 
                        onClick={logout}
                        className="w-full text-left px-3 py-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                      >
                        Cerrar sesión
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
} 