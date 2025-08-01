import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Calendar, 
  TrendingUp, 
  Dumbbell, 
  Target, 
  Award, 
  Clock,
  Heart,
  Moon,
  Utensils,
  CheckCircle,
  MessageCircle,
  Plus,
  ChevronRight,
  Droplets,
  Zap,
  Save
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { formatDate } from '../utils/helpers'
import { MOOD_OPTIONS, SLEEP_QUALITY, DIET_ADHERENCE } from '../utils/constants'
import { FeedbackSystem } from '../components/feedback/FeedbackSystem'
import { 
  dailyTrackingService, 
  workoutService, 
  progressService,
  nutritionService,
  achievementsService,
  trainerService,
  initializeDefaultData
} from '../utils/storage'

export default function DashboardPage() {
  const { user } = useAuth()
  
  // Estado del tracking diario - ahora viene del storage
  const [todayTracking, setTodayTracking] = useState({})
  const [weeklyStats, setWeeklyStats] = useState({})
  const [workoutStats, setWorkoutStats] = useState({})
  const [progressStats, setProgressStats] = useState({})
  const [todayNutrition, setTodayNutrition] = useState({})
  const [achievements, setAchievements] = useState([])
  
  // Estados de UI
  const [showFeedback, setShowFeedback] = useState(false)
  const [showSuccess, setShowSuccess] = useState('')
  const [tasksCompleted, setTasksCompleted] = useState(new Set())

  // Cargar datos al montar el componente
  useEffect(() => {
    loadDashboardData()
    
    // Inicializar datos por defecto si es necesario
    initializeDefaultData()
  }, [])

  const loadDashboardData = () => {
    // Cargar tracking de hoy
    setTodayTracking(dailyTrackingService.getTodayTracking())
    
    // Cargar estadísticas semanales
    setWeeklyStats(dailyTrackingService.getWeeklyStats())
    
    // Cargar estadísticas de entrenamientos
    setWorkoutStats(workoutService.getWorkoutStats())
    
    // Cargar estadísticas de progreso
    setProgressStats(progressService.getProgressStats())
    
    // Cargar nutrición de hoy
    setTodayNutrition(nutritionService.getTodayMacros())
    
    // Cargar logros
    setAchievements(achievementsService.getAchievements())
    
    // Verificar nuevos logros
    const newAchievements = achievementsService.checkAndUnlockAchievements()
    if (newAchievements.length > 0) {
      setShowSuccess(`¡Nuevo logro desbloqueado: ${newAchievements[0].name}!`)
      setTimeout(() => setShowSuccess(''), 5000)
    }
  }

  // Funciones para actualizar tracking
  const updateTracking = async (field, value) => {
    const updatedData = { [field]: value }
    
    // Guardar en storage
    const success = dailyTrackingService.saveTodayTracking(updatedData)
    
    if (success) {
      // Actualizar estado local
      setTodayTracking(prev => ({ ...prev, ...updatedData }))
      
      // Recargar estadísticas
      setWeeklyStats(dailyTrackingService.getWeeklyStats())
      
      // Verificar logros
      const newAchievements = achievementsService.checkAndUnlockAchievements()
      if (newAchievements.length > 0) {
        setShowSuccess(`¡Nuevo logro desbloqueado: ${newAchievements[0].name}!`)
        setTimeout(() => setShowSuccess(''), 5000)
      }
      
      setShowSuccess(`${getFieldName(field)} actualizado correctamente`)
      setTimeout(() => setShowSuccess(''), 3000)
    }
  }

  const getFieldName = (field) => {
    const names = {
      mood: 'Estado de ánimo',
      sleepHours: 'Horas de sueño',
      dietAdherence: 'Adherencia a dieta',
      workoutCompleted: 'Entrenamiento',
      waterIntake: 'Consumo de agua',
      weight: 'Peso',
      energy: 'Nivel de energía'
    }
    return names[field] || field
  }

  // Tareas dinámicas basadas en datos reales
  const getTodayTasks = () => {
    const baseId = new Date().toISOString().split('T')[0]
    
    return [
      {
        id: `workout-${baseId}`,
        title: weeklyStats.workoutsCompleted < weeklyStats.totalWorkouts ? 
               'Completar entrenamiento del día' : 'Entrenamiento completado ✅',
        completed: todayTracking.workoutCompleted || false,
        duration: '45-60 min',
        action: () => updateTracking('workoutCompleted', !todayTracking.workoutCompleted)
      },
      {
        id: `nutrition-${baseId}`,
        title: todayNutrition.calories < 1500 ? 
               'Registrar comidas del día' : 'Objetivo calórico en progreso',
        completed: todayNutrition.calories >= 1500,
        duration: '5 min',
        action: () => setShowSuccess('Ve a la sección Nutrición para registrar comidas')
      },
      {
        id: `water-${baseId}`,
        title: (todayTracking.waterIntake || 0) >= 2000 ? 
               'Hidratación completa ✅' : 'Beber 2L de agua',
        completed: (todayTracking.waterIntake || 0) >= 2000,
        duration: 'Todo el día',
        action: () => {
          const newAmount = Math.min((todayTracking.waterIntake || 0) + 250, 3000)
          updateTracking('waterIntake', newAmount)
        }
      },
      {
        id: `weight-${baseId}`,
        title: progressStats.totalEntries > 0 ? 
               'Peso registrado esta semana' : 'Registrar peso corporal',
        completed: progressStats.totalEntries > 0,
        duration: '2 min',
        action: () => setShowSuccess('Ve a la sección Progreso para registrar tu peso')
      },
      {
        id: `mood-${baseId}`,
        title: todayTracking.mood ? 
               'Estado de ánimo registrado ✅' : 'Registrar estado de ánimo',
        completed: !!todayTracking.mood,
        duration: '1 min',
        action: () => setShowSuccess('Selecciona tu estado de ánimo arriba')
      }
    ]
  }

  const todayTasks = getTodayTasks()

  // Actividad reciente dinámica
  const getRecentActivity = () => {
    const activities = []
    
    // Agregar entrenamientos recientes
    const recentWorkouts = workoutService.getWorkoutHistory(3)
    recentWorkouts.forEach(workout => {
      activities.push({
        id: `workout-${workout.id}`,
        type: 'workout',
        title: `Completaste: ${workout.name || 'Entrenamiento'}`,
        time: formatTimeAgo(new Date(workout.completedAt)),
        icon: Dumbbell,
        color: 'text-green-500'
      })
    })

    // Agregar logros recientes
    const recentAchievements = achievements.slice(0, 2)
    recentAchievements.forEach(achievement => {
      activities.push({
        id: `achievement-${achievement.id}`,
        type: 'achievement',
        title: `¡Logro desbloqueado: ${achievement.name}!`,
        time: formatTimeAgo(new Date(achievement.unlockedAt)),
        icon: Award,
        color: 'text-primary-500'
      })
    })

    // Agregar progreso reciente
    if (progressStats.totalEntries > 0) {
      activities.push({
        id: 'progress-weight',
        type: 'progress',
        title: 'Peso actualizado',
        time: 'Hoy',
        icon: TrendingUp,
        color: 'text-blue-500'
      })
    }

    return activities.slice(0, 4) // Mostrar máximo 4
  }

  const formatTimeAgo = (date) => {
    const now = new Date()
    const diff = now - date
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) return `Hace ${minutes} min`
    if (hours < 24) return `Hace ${hours}h`
    return `Hace ${days} días`
  }

  // Mock feedback (se implementará completamente después)
  const recentFeedback = [
    {
      id: 1,
      from: 'Tensai',
      message: 'Excelente progreso esta semana. Tu consistencia se nota en los resultados.',
      time: 'Hace 2 horas',
      type: 'progress',
      unread: true
    }
  ]

  if (showFeedback) {
    return (
      <div className="min-h-screen bg-dark-900 p-4 lg:p-6">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => setShowFeedback(false)}
            className="btn-secondary mb-6"
          >
            ← Volver al Dashboard
          </button>
          <FeedbackSystem />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Notificación de éxito */}
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg"
          >
            <div className="flex items-center space-x-2">
              <CheckCircle size={20} />
              <span>{showSuccess}</span>
            </div>
          </motion.div>
        )}

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              ¡Hola, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-dark-400">
              {formatDate(new Date())} • {weeklyStats.workoutsCompleted || 0} de {weeklyStats.totalWorkouts || 5} entrenamientos esta semana
            </p>
          </div>
          
          <div className="mt-4 lg:mt-0 flex items-center space-x-3">
            <div className="bg-primary-500/10 border border-primary-500/20 rounded-xl px-4 py-2">
              <span className="text-primary-500 font-medium">
                {weeklyStats.adherence || 0}% Adherencia
              </span>
            </div>
          </div>
        </motion.div>

        {/* Seguimiento rápido diario */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
            <Calendar className="text-primary-500" size={24} />
            <span>Seguimiento Diario</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Estado de ánimo */}
            <div className="min-w-0">
              <label className="block text-sm font-medium text-dark-300 mb-3">
                ¿Cómo te sientes hoy?
              </label>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.slice(0, 5).map((mood) => (
                  <button
                    key={mood.value}
                    onClick={() => updateTracking('mood', mood.value)}
                    className={`text-2xl p-2 rounded-lg transition-all flex-shrink-0 ${
                      todayTracking.mood === mood.value 
                        ? 'bg-primary-500/20 scale-110' 
                        : 'hover:bg-dark-700'
                    }`}
                    title={mood.label}
                  >
                    {mood.emoji}
                  </button>
                ))}
              </div>
              {todayTracking.mood && (
                <p className="text-xs text-green-400 mt-1">
                  ✓ {MOOD_OPTIONS.find(m => m.value === todayTracking.mood)?.label}
                </p>
              )}
            </div>

            {/* Sueño */}
            <div className="min-w-0">
              <label className="block text-sm font-medium text-dark-300 mb-3">
                Horas de sueño
              </label>
              <div className="flex items-center space-x-2 justify-center">
                <Moon className="text-indigo-400 flex-shrink-0" size={20} />
                <input
                  type="number"
                  value={todayTracking.sleepHours || ''}
                  onChange={(e) => updateTracking('sleepHours', parseFloat(e.target.value))}
                  placeholder="8"
                  className="input-primary w-16 text-center flex-shrink-0"
                  min="0"
                  max="12"
                  step="0.5"
                />
                <span className="text-dark-400 flex-shrink-0">hrs</span>
              </div>
              {todayTracking.sleepHours && (
                <p className="text-xs text-green-400 mt-1 text-center">
                  ✓ {todayTracking.sleepHours}h registradas
                </p>
              )}
            </div>

            {/* Dieta */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-3">
                Adherencia a dieta
              </label>
              <select
                value={todayTracking.dietAdherence || ''}
                onChange={(e) => updateTracking('dietAdherence', e.target.value)}
                className="input-primary"
              >
                <option value="">Seleccionar</option>
                {DIET_ADHERENCE.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              {todayTracking.dietAdherence && (
                <p className="text-xs text-green-400 mt-1">
                  ✓ {DIET_ADHERENCE.find(d => d.value === todayTracking.dietAdherence)?.label}
                </p>
              )}
            </div>

            {/* Agua */}
            <div className="min-w-0">
              <label className="block text-sm font-medium text-dark-300 mb-3">
                Agua (ml)
              </label>
              <div className="flex items-center space-x-2 justify-center">
                <Droplets className="text-blue-400 flex-shrink-0" size={20} />
                <input
                  type="number"
                  value={todayTracking.waterIntake || ''}
                  onChange={(e) => updateTracking('waterIntake', parseInt(e.target.value))}
                  placeholder="2000"
                  className="input-primary w-24 text-center flex-shrink-0"
                  min="0"
                  max="5000"
                  step="250"
                />
                <span className="text-dark-400 flex-shrink-0">ml</span>
              </div>
              <div className="flex justify-center mt-2">
                <button
                  onClick={() => updateTracking('waterIntake', (todayTracking.waterIntake || 0) + 250)}
                  className="btn-ghost text-xs px-3 py-1"
                >
                  +250ml
                </button>
              </div>
              {todayTracking.waterIntake && (
                <p className="text-xs text-green-400 mt-1 text-center">
                  ✓ {todayTracking.waterIntake}ml registrados
                </p>
              )}
            </div>

            {/* Entrenamiento */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-3">
                Entrenamiento
              </label>
              <button
                onClick={() => updateTracking('workoutCompleted', !todayTracking.workoutCompleted)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all w-full justify-center ${
                  todayTracking.workoutCompleted 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                    : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                }`}
              >
                <CheckCircle size={16} />
                <span>{todayTracking.workoutCompleted ? 'Completado' : 'Pendiente'}</span>
              </button>
              {todayTracking.workoutCompleted && (
                <p className="text-xs text-green-400 mt-1 text-center">
                  ✓ ¡Bien hecho!
                </p>
              )}
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Resumen semanal */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
              <TrendingUp className="text-primary-500" size={24} />
              <span>Resumen Semanal</span>
            </h2>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                <div className="text-2xl font-bold text-primary-500 mb-1">
                  {weeklyStats.workoutsCompleted || 0}/{weeklyStats.totalWorkouts || 5}
                </div>
                <div className="text-sm text-dark-400">Entrenamientos</div>
              </div>
              
              <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                <div className="text-2xl font-bold text-green-500 mb-1">
                  {weeklyStats.avgSleep || 0}h
                </div>
                <div className="text-sm text-dark-400">Sueño promedio</div>
              </div>
              
              <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                <div className="text-2xl font-bold text-blue-500 mb-1">
                  {progressStats.weightChange > 0 ? '+' : ''}{Number(progressStats.weightChange || 0).toFixed(1)}kg
                </div>
                <div className="text-sm text-dark-400">Cambio peso</div>
              </div>
              
              <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                <div className="text-2xl font-bold text-yellow-500 mb-1">
                  {workoutStats.totalCalories || 0}
                </div>
                <div className="text-sm text-dark-400">Calorías quemadas</div>
              </div>
            </div>

            {/* Progreso del objetivo */}
            <div className="bg-dark-700/30 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white font-medium">Objetivo semanal</span>
                <span className="text-primary-500 font-bold">
                  {weeklyStats.adherence || 0}%
                </span>
              </div>
              <div className="w-full bg-dark-600 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-primary-500 to-primary-400 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${weeklyStats.adherence || 0}%` }}
                />
              </div>
              <p className="text-sm text-dark-400 mt-2">
                {(weeklyStats.totalWorkouts || 5) - (weeklyStats.workoutsCompleted || 0)} entrenamientos restantes esta semana
              </p>
            </div>
          </motion.div>

          {/* Tareas de hoy */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
              <Target className="text-primary-500" size={24} />
              <span>Tareas de Hoy</span>
            </h2>

            <div className="space-y-3">
              {todayTasks.map((task) => (
                <div key={task.id} className="flex items-start space-x-3 p-3 bg-dark-700/30 rounded-xl">
                  <button
                    onClick={task.action}
                    className={`mt-1 w-5 h-5 rounded-full border-2 transition-all ${
                      task.completed 
                        ? 'bg-primary-500 border-primary-500' 
                        : 'border-dark-500 hover:border-primary-500'
                    }`}
                  >
                    {task.completed && (
                      <CheckCircle size={12} className="text-white m-0.5" />
                    )}
                  </button>
                  <div className="flex-1">
                    <h3 className={`text-sm font-medium ${
                      task.completed ? 'text-dark-400 line-through' : 'text-white'
                    }`}>
                      {task.title}
                    </h3>
                    <p className="text-xs text-dark-500 flex items-center space-x-1 mt-1">
                      <Clock size={12} />
                      <span>{task.duration}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-primary-500/10 rounded-xl border border-primary-500/20">
              <div className="text-center">
                <div className="text-lg font-bold text-primary-500">
                  {todayTasks.filter(t => t.completed).length}/{todayTasks.length}
                </div>
                <div className="text-xs text-primary-400">Tareas completadas</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Feedback reciente */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
              <MessageCircle className="text-primary-500" size={24} />
              <span>Feedback Reciente</span>
            </h2>
            <button
              onClick={() => setShowFeedback(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus size={16} />
              <span>Ver Todo</span>
            </button>
          </div>

          {recentFeedback.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="mx-auto mb-4 text-dark-500" size={48} />
              <p className="text-dark-400">No hay feedback reciente</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentFeedback.map((feedback) => (
                <div
                  key={feedback.id}
                  className={`p-4 bg-dark-700/30 rounded-xl border-l-4 ${
                    feedback.type === 'progress' ? 'border-green-500' : 'border-blue-500'
                  } ${feedback.unread ? 'ring-2 ring-primary-500/20' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-medium text-white">{feedback.from}</span>
                        {feedback.unread && (
                          <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                        )}
                        <span className="text-xs text-dark-400">{feedback.time}</span>
                      </div>
                      <p className="text-dark-300 text-sm">{feedback.message}</p>
                    </div>
                    <button
                      onClick={() => setShowFeedback(true)}
                      className="text-dark-400 hover:text-white transition-colors"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Actividad reciente */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
            <Clock className="text-primary-500" size={24} />
            <span>Actividad Reciente</span>
          </h2>

          <div className="space-y-4">
            {getRecentActivity().map((activity) => (
              <div key={activity.id} className="flex items-center space-x-4 p-3 bg-dark-700/30 rounded-xl hover:bg-dark-700/50 transition-colors">
                <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center">
                  <activity.icon size={20} className="text-primary-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-medium">{activity.title}</h3>
                  <p className="text-sm text-dark-400">{activity.time}</p>
                </div>
              </div>
            ))}
            
            {getRecentActivity().length === 0 && (
              <div className="text-center py-4">
                <Clock className="mx-auto mb-2 text-dark-500" size={32} />
                <p className="text-dark-400">No hay actividad reciente</p>
                <p className="text-dark-500 text-sm">¡Completa tu primer entrenamiento!</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
} 