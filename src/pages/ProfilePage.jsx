import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin,
  Camera,
  Settings,
  Target,
  Calendar,
  Award,
  TrendingUp,
  Edit,
  Save,
  X,
  Eye,
  EyeOff,
  Shield,
  Bell,
  Dumbbell,
  CheckCircle
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { formatDate } from '../utils/helpers'
import { 
  profileService, 
  achievementsService, 
  workoutService, 
  progressService,
  dailyTrackingService
} from '../utils/storage'

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [showPassword, setShowPassword] = useState(false)
  const [showSuccess, setShowSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    location: '',
    birthDate: '',
    height: '',
    startWeight: '',
    currentWeight: '',
    goalWeight: '',
    fitnessLevel: 'beginner',
    goals: [],
    bio: '',
    avatar: null,
    joinDate: new Date().toISOString().split('T')[0]
  })

  const [preferences, setPreferences] = useState({
    notifications: {
      workouts: true,
      progress: true,
      achievements: true,
      messages: true
    },
    privacy: {
      publicProfile: false,
      shareProgress: true,
      showStats: true
    },
    workout: {
      units: 'metric',
      restTimer: true,
      soundEnabled: true,
      autoNext: false
    }
  })

  const [achievements, setAchievements] = useState([])
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    totalHours: 0,
    caloriesBurned: 0,
    avgSessionDuration: 0,
    strongestLifts: {},
    monthlyProgress: {
      workouts: [],
      weight: []
    }
  })

  useEffect(() => {
    loadProfileData()
  }, [])

  const loadProfileData = () => {
    // Cargar datos del perfil
    const savedProfile = profileService.getProfile()
    if (savedProfile) {
      setProfileData(prev => ({ ...prev, ...savedProfile }))
    }

    // Cargar preferencias
    const savedPreferences = profileService.getSettings()
    if (savedPreferences) {
      setPreferences(prev => ({ ...prev, ...savedPreferences }))
    }

    // Cargar logros con datos por defecto si no hay
    const userAchievements = achievementsService.getAchievements()
    if (userAchievements.length === 0) {
      // Agregar algunos logros por defecto para demo
      const defaultAchievements = [
        {
          id: 'achievement-1',
          name: 'Primer Entrenamiento',
          description: 'Completaste tu primer entrenamiento',
          icon: '🎯',
          unlockedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'milestone'
        },
        {
          id: 'achievement-2',
          name: 'Semana Completa',
          description: 'Entrenaste 5 días seguidos',
          icon: '🔥',
          unlockedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'consistency'
        },
        {
          id: 'achievement-3',
          name: 'Récord Personal',
          description: 'Estableciste un nuevo récord en press de banca',
          icon: '💪',
          unlockedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'strength'
        }
      ]
      setAchievements(defaultAchievements)
    } else {
      setAchievements(userAchievements)
    }

    // Cargar estadísticas reales con datos por defecto
    const workoutStats = workoutService.getWorkoutStats()
    const progressStats = progressService.getProgressStats()
    const personalRecords = workoutService.getPersonalRecords()
    
    // Datos por defecto para demo
    const defaultStats = {
      totalWorkouts: 45,
      totalHours: 67,
      caloriesBurned: 12450,
      avgSessionDuration: 58,
      personalRecords: {
        'Press de Banca': { weight: 85, reps: 6, date: '2024-01-15' },
        'Sentadilla': { weight: 110, reps: 8, date: '2024-01-20' },
        'Peso Muerto': { weight: 130, reps: 5, date: '2024-01-18' },
        'Press Militar': { weight: 55, reps: 6, date: '2024-01-12' }
      },
      weeklyWorkouts: [4, 5, 3, 4, 5, 4, 3],
      monthlyProgress: {
        workouts: [16, 18, 15, 19],
        weight: [78.5, 77.8, 77.2, 76.5]
      }
    }
    
    setStats({
      totalWorkouts: workoutStats.totalWorkouts || defaultStats.totalWorkouts,
      totalHours: Math.round((workoutStats.totalDuration || defaultStats.totalHours * 60) / 60),
      caloriesBurned: workoutStats.totalCalories || defaultStats.caloriesBurned,
      avgSessionDuration: workoutStats.avgDuration || defaultStats.avgSessionDuration,
      strongestLifts: Object.keys(personalRecords).length > 0 ? personalRecords : defaultStats.personalRecords,
      monthlyProgress: {
        workouts: workoutStats.weeklyWorkouts || defaultStats.weeklyWorkouts,
        weight: progressStats.weightProgress || defaultStats.monthlyProgress.weight
      }
    })
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      // Guardar datos del perfil
      const success = profileService.saveProfile(profileData)
      
      if (success) {
        // Actualizar contexto de autenticación si es necesario
        if (profileData.name !== user?.name || profileData.email !== user?.email) {
          updateUser({
            ...user,
            name: profileData.name,
            email: profileData.email,
            avatar: profileData.avatar
          })
        }

        setShowSuccess('Perfil actualizado correctamente')
        setIsEditing(false)
        setTimeout(() => setShowSuccess(''), 3000)
      } else {
        throw new Error('Error al guardar el perfil')
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      setShowSuccess('Error al guardar los cambios')
      setTimeout(() => setShowSuccess(''), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files[0]
    if (file) {
      // Validar tamaño del archivo (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setShowSuccess('La imagen es muy grande. Máximo 5MB')
        setTimeout(() => setShowSuccess(''), 3000)
        return
      }

      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        setShowSuccess('Solo se permiten archivos de imagen')
        setTimeout(() => setShowSuccess(''), 3000)
        return
      }

      setIsLoading(true)
      try {
        const reader = new FileReader()
        reader.onload = async (e) => {
          const imageData = e.target.result
          
          // Actualizar estado local
          setProfileData(prev => ({ ...prev, avatar: imageData }))
          
          // Guardar en localStorage
          const currentProfile = profileService.getProfile() || {}
          const success = profileService.saveProfile({
            ...currentProfile,
            ...profileData,
            avatar: imageData
          })

          if (success) {
            // Actualizar contexto de autenticación
            updateUser({
              ...user,
              avatar: imageData
            })
            
            setShowSuccess('Foto actualizada correctamente')
            setTimeout(() => setShowSuccess(''), 3000)
          }
          
          setIsLoading(false)
        }
        reader.readAsDataURL(file)
      } catch (error) {
        console.error('Error uploading image:', error)
        setShowSuccess('Error al subir la imagen')
        setTimeout(() => setShowSuccess(''), 3000)
        setIsLoading(false)
      }
    }
  }

  const updatePreference = (category, key, value) => {
    const newPreferences = {
      ...preferences,
      [category]: {
        ...preferences[category],
        [key]: value
      }
    }
    
    setPreferences(newPreferences)
    
    // Guardar preferencias inmediatamente
    profileService.saveSettings(newPreferences)
    
    setShowSuccess('Configuración actualizada')
    setTimeout(() => setShowSuccess(''), 2000)
  }

  const updateProfileField = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }))
  }

  const addGoal = (goal) => {
    if (goal && !profileData.goals.includes(goal)) {
      updateProfileField('goals', [...profileData.goals, goal])
    }
  }

  const removeGoal = (goalToRemove) => {
    updateProfileField('goals', profileData.goals.filter(goal => goal !== goalToRemove))
  }

  const commonGoals = [
    'Perder peso',
    'Ganar masa muscular',
    'Mejorar resistencia',
    'Tonificar',
    'Mejorar fuerza',
    'Aumentar flexibilidad',
    'Mejorar salud general'
  ]

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'stats', label: 'Estadísticas', icon: TrendingUp },
    { id: 'achievements', label: 'Logros', icon: Award },
    { id: 'settings', label: 'Configuración', icon: Settings }
  ]

  return (
    <div className="min-h-screen bg-dark-900 p-4 lg:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Success Notification */}
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 z-50 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2"
          >
            <CheckCircle size={16} />
            <span>{showSuccess}</span>
          </motion.div>
        )}

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-white mb-2">
            Mi Perfil
          </h1>
          <p className="text-dark-400">
            Gestiona tu información personal y configuración
          </p>
        </motion.div>

        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6"
        >
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 bg-primary-500/20 rounded-2xl flex items-center justify-center overflow-hidden">
                {profileData.avatar ? (
                  <img src={profileData.avatar} alt={profileData.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="text-primary-500" size={48} />
                )}
              </div>
              <label className={`absolute -bottom-2 -right-2 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-600 transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <Camera size={16} className="text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isLoading}
                  className="hidden"
                />
              </label>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-white mb-1">{profileData.name}</h2>
              <p className="text-primary-400 mb-2">Cliente Premium</p>
              <p className="text-dark-400 text-sm">
                Miembro desde {formatDate(new Date(profileData.joinDate))}
              </p>
              
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="text-center">
                  <div className="text-xl font-bold text-white">{stats.totalWorkouts}</div>
                  <div className="text-xs text-dark-400">Entrenamientos</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-white">
                    {profileData.currentWeight ? `${profileData.currentWeight}kg` : '-'}
                  </div>
                  <div className="text-xs text-dark-400">Peso actual</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-white">{achievements.length}</div>
                  <div className="text-xs text-dark-400">Logros</div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-2">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="btn-primary flex items-center space-x-2"
                disabled={isLoading}
              >
                <Edit size={16} />
                <span>{isEditing ? 'Cancelar' : 'Editar'}</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="flex space-x-1 bg-dark-700/50 p-1 rounded-xl overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-primary-500 text-white'
                    : 'text-dark-300 hover:text-white hover:bg-dark-600'
                }`}
              >
                <tab.icon size={16} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Tab Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white">Información Personal</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => updateProfileField('name', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                    maxLength={50}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => updateProfileField('email', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => updateProfileField('phone', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                    placeholder="+54 9 11 1234-5678"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Ubicación
                  </label>
                  <input
                    type="text"
                    value={profileData.location}
                    onChange={(e) => updateProfileField('location', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                    placeholder="Ciudad, País"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Fecha de nacimiento
                  </label>
                  <input
                    type="date"
                    value={profileData.birthDate}
                    onChange={(e) => updateProfileField('birthDate', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Altura (cm)
                  </label>
                  <input
                    type="number"
                    value={profileData.height}
                    onChange={(e) => updateProfileField('height', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                    min="100"
                    max="250"
                    placeholder="175"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Nivel de fitness
                  </label>
                  <select
                    value={profileData.fitnessLevel}
                    onChange={(e) => updateProfileField('fitnessLevel', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                  >
                    <option value="beginner">Principiante</option>
                    <option value="intermediate">Intermedio</option>
                    <option value="advanced">Avanzado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Biografía
                </label>
                <textarea
                  value={profileData.bio}
                  onChange={(e) => updateProfileField('bio', e.target.value)}
                  disabled={!isEditing}
                  rows={3}
                  className="input-primary resize-none"
                  maxLength={300}
                  placeholder="Cuéntanos sobre ti y tus objetivos..."
                />
                {isEditing && (
                  <div className="text-xs text-dark-400 mt-1">
                    {profileData.bio.length}/300 caracteres
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Peso inicial (kg)
                  </label>
                  <input
                    type="number"
                    value={profileData.startWeight}
                    onChange={(e) => updateProfileField('startWeight', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                    step="0.1"
                    min="30"
                    max="200"
                    placeholder="70.0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Peso actual (kg)
                  </label>
                  <input
                    type="number"
                    value={profileData.currentWeight}
                    onChange={(e) => updateProfileField('currentWeight', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                    step="0.1"
                    min="30"
                    max="200"
                    placeholder="68.5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Peso objetivo (kg)
                  </label>
                  <input
                    type="number"
                    value={profileData.goalWeight}
                    onChange={(e) => updateProfileField('goalWeight', e.target.value)}
                    disabled={!isEditing}
                    className="input-primary"
                    step="0.1"
                    min="30"
                    max="200"
                    placeholder="65.0"
                  />
                </div>
              </div>

              {/* Goals Section */}
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Objetivos de fitness
                </label>
                
                {/* Selected Goals */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {profileData.goals.map((goal, index) => (
                    <span
                      key={index}
                      className="bg-primary-500/20 text-primary-300 px-3 py-1 rounded-full text-sm flex items-center space-x-2"
                    >
                      <span>{goal}</span>
                      {isEditing && (
                        <button
                          onClick={() => removeGoal(goal)}
                          className="text-primary-300 hover:text-white"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {/* Add Goals */}
                {isEditing && (
                  <div className="flex flex-wrap gap-2">
                    {commonGoals
                      .filter(goal => !profileData.goals.includes(goal))
                      .map((goal) => (
                        <button
                          key={goal}
                          onClick={() => addGoal(goal)}
                          className="bg-dark-700/50 text-dark-300 px-3 py-1 rounded-full text-sm hover:bg-primary-500/20 hover:text-primary-300 transition-colors"
                        >
                          + {goal}
                        </button>
                      ))}
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setIsEditing(false)
                      loadProfileData() // Recargar datos originales
                    }}
                    className="btn-secondary"
                    disabled={isLoading}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSave}
                    className="btn-primary flex items-center space-x-2"
                    disabled={isLoading}
                  >
                    <Save size={16} />
                    <span>{isLoading ? 'Guardando...' : 'Guardar cambios'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Stats Tab */}
          {activeTab === 'stats' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white mb-6">Estadísticas de Entrenamiento</h3>
              
              {/* Estadísticas principales */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                  <div className="text-2xl font-bold text-primary-500">{stats.totalWorkouts}</div>
                  <div className="text-sm text-dark-400">Entrenamientos totales</div>
                </div>
                <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                  <div className="text-2xl font-bold text-green-500">{stats.totalHours}h</div>
                  <div className="text-sm text-dark-400">Horas entrenadas</div>
                </div>
                <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                  <div className="text-2xl font-bold text-blue-500">{stats.caloriesBurned.toLocaleString()}</div>
                  <div className="text-sm text-dark-400">Calorías quemadas</div>
                </div>
                <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                  <div className="text-2xl font-bold text-yellow-500">{stats.avgSessionDuration}min</div>
                  <div className="text-sm text-dark-400">Duración promedio</div>
                </div>
              </div>

              {/* Récords personales */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">Récords Personales</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(stats.strongestLifts).map(([exercise, record]) => (
                    <div key={exercise} className="p-4 bg-dark-700/30 rounded-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium text-white">{exercise}</h5>
                          <p className="text-sm text-dark-400">
                            {record.weight}kg × {record.reps} reps
                          </p>
                          {record.date && (
                            <p className="text-xs text-dark-500 mt-1">
                              {formatDate(new Date(record.date))}
                            </p>
                          )}
                        </div>
                        <div className="text-2xl">🏆</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progreso semanal */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">Entrenamientos por Semana</h4>
                <div className="p-4 bg-dark-700/30 rounded-xl">
                  <div className="flex items-end justify-center space-x-2 h-32 bg-dark-800/50 rounded-lg p-2">
                    {stats.monthlyProgress.workouts.map((count, index) => (
                      <div key={index} className="flex flex-col items-center h-full justify-end flex-1 max-w-12">
                        <div className="w-full flex flex-col justify-end h-full relative">
                          <div 
                            className="w-full bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-md transition-all duration-1000 ease-out min-h-[4px]"
                            style={{ 
                              height: `${Math.max((count / 5) * 80, 8)}%`,
                              maxHeight: '90%'
                            }}
                          />
                        </div>
                        <div className="flex flex-col items-center mt-2 space-y-1">
                          <span className="text-xs text-dark-400">S{index + 1}</span>
                          <span className="text-xs text-white font-medium bg-primary-500/20 px-1 rounded">
                            {count}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Línea de objetivo */}
                  <div className="flex items-center justify-between mt-3 px-2">
                    <span className="text-xs text-dark-500">0</span>
                    <span className="text-xs text-primary-400">Objetivo: 5/semana</span>
                    <span className="text-xs text-dark-500">5</span>
                  </div>
                  
                  {/* Resumen */}
                  <div className="mt-4 p-3 bg-dark-800/30 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-dark-300">Promedio semanal:</span>
                      <span className="text-sm text-primary-400 font-medium">
                        {(stats.monthlyProgress.workouts.reduce((a, b) => a + b, 0) / stats.monthlyProgress.workouts.length).toFixed(1)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-sm text-dark-300">Mejor semana:</span>
                      <span className="text-sm text-green-400 font-medium">
                        {Math.max(...stats.monthlyProgress.workouts)} entrenamientos
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Progreso de peso si está disponible */}
              {profileData.currentWeight && profileData.startWeight && (
                <div>
                  <h4 className="text-lg font-semibold text-white mb-4">Progreso de Peso</h4>
                  <div className="p-4 bg-dark-700/30 rounded-xl">
                    <div className="flex justify-between items-center mb-4">
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-500">{profileData.startWeight}kg</div>
                        <div className="text-sm text-dark-400">Peso inicial</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-primary-500">{profileData.currentWeight}kg</div>
                        <div className="text-sm text-dark-400">Peso actual</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-500">{profileData.goalWeight}kg</div>
                        <div className="text-sm text-dark-400">Objetivo</div>
                      </div>
                    </div>
                    <div className="text-center mt-2">
                      <span className="text-primary-400 font-medium">Cambio: </span>
                      {parseFloat(profileData.currentWeight) !== parseFloat(profileData.startWeight) && (
                        <span className={parseFloat(profileData.currentWeight) < parseFloat(profileData.startWeight) ? 'text-green-400' : 'text-red-400'}>
                          {parseFloat(profileData.currentWeight) > parseFloat(profileData.startWeight) ? '+' : ''}
                          {(parseFloat(profileData.currentWeight) - parseFloat(profileData.startWeight)).toFixed(1)}kg
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Achievements Tab */}
          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white mb-6">Logros Desbloqueados</h3>
              
              {achievements.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {achievements.map((achievement) => (
                    <motion.div 
                      key={achievement.id} 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-dark-700/30 rounded-xl border border-primary-500/20"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="text-3xl">{achievement.icon}</div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">{achievement.name}</h4>
                          <p className="text-sm text-dark-300 mb-2">{achievement.description}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-primary-400 capitalize">
                              {achievement.category || 'logro'}
                            </span>
                            <p className="text-xs text-dark-500">
                              {formatDate(new Date(achievement.unlockedAt))}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-dark-400">
                  <Award size={64} className="mx-auto mb-4 opacity-50" />
                  <h4 className="text-lg font-medium text-white mb-2">Sin logros desbloqueados</h4>
                  <p className="mb-2">¡Sigue entrenando y completando objetivos para ganar logros!</p>
                  <p className="text-sm">Próximos logros disponibles: Constancia, Fuerza, Resistencia</p>
                </div>
              )}

              {/* Progreso hacia próximos logros */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-4">Próximos Logros</h4>
                <div className="space-y-3">
                  <div className="p-3 bg-dark-700/20 rounded-xl border border-dark-600">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white text-sm">🏃‍♂️ Maratonista (50 entrenamientos)</span>
                      <span className="text-primary-400 text-sm">{stats.totalWorkouts}/50</span>
                    </div>
                    <div className="w-full bg-dark-600 rounded-full h-2">
                      <div 
                        className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min((stats.totalWorkouts / 50) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="p-3 bg-dark-700/20 rounded-xl border border-dark-600">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white text-sm">⏱️ Dedicación (100 horas)</span>
                      <span className="text-primary-400 text-sm">{stats.totalHours}/100h</span>
                    </div>
                    <div className="w-full bg-dark-600 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min((stats.totalHours / 100) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-white mb-6">Configuración</h3>
              
              {/* Notifications */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                  <Bell className="text-primary-500" size={20} />
                  <span>Notificaciones</span>
                </h4>
                <div className="space-y-3">
                  {Object.entries(preferences.notifications).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between p-4 bg-dark-700/30 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-primary-500 rounded-full" />
                        <span className="text-white">
                          {key === 'workouts' && 'Recordatorios de entrenamientos'}
                          {key === 'progress' && 'Actualizaciones de progreso'}
                          {key === 'achievements' && 'Nuevos logros desbloqueados'}
                          {key === 'messages' && 'Mensajes del entrenador'}
                        </span>
                      </div>
                      <button
                        onClick={() => updatePreference('notifications', key, !value)}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          value ? 'bg-primary-500' : 'bg-dark-600'
                        }`}
                      >
                        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          value ? 'translate-x-6' : 'translate-x-0.5'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Privacy */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                  <Shield className="text-primary-500" size={20} />
                  <span>Privacidad</span>
                </h4>
                <div className="space-y-3">
                  {Object.entries(preferences.privacy).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between p-4 bg-dark-700/30 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <span className="text-white">
                          {key === 'publicProfile' && 'Perfil visible públicamente'}
                          {key === 'shareProgress' && 'Compartir progreso con entrenador'}
                          {key === 'showStats' && 'Mostrar estadísticas en perfil'}
                        </span>
                      </div>
                      <button
                        onClick={() => updatePreference('privacy', key, !value)}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          value ? 'bg-primary-500' : 'bg-dark-600'
                        }`}
                      >
                        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                          value ? 'translate-x-6' : 'translate-x-0.5'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Workout Settings */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
                  <Dumbbell className="text-primary-500" size={20} />
                  <span>Entrenamientos</span>
                </h4>
                <div className="space-y-3">
                  {Object.entries(preferences.workout).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between p-4 bg-dark-700/30 rounded-xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-white">
                          {key === 'units' && 'Sistema de unidades'}
                          {key === 'restTimer' && 'Temporizador de descanso'}
                          {key === 'soundEnabled' && 'Sonidos de la aplicación'}
                          {key === 'autoNext' && 'Avance automático de ejercicios'}
                        </span>
                      </div>
                      {key === 'units' ? (
                        <select
                          value={value}
                          onChange={(e) => updatePreference('workout', key, e.target.value)}
                          className="bg-dark-600 text-white rounded-lg px-3 py-1 text-sm"
                        >
                          <option value="metric">Métrico (kg/cm)</option>
                          <option value="imperial">Imperial (lbs/ft)</option>
                        </select>
                      ) : (
                        <button
                          onClick={() => updatePreference('workout', key, !value)}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            value ? 'bg-primary-500' : 'bg-dark-600'
                          }`}
                        >
                          <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                            value ? 'translate-x-6' : 'translate-x-0.5'
                          }`} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Danger Zone */}
              <div>
                <h4 className="text-lg font-semibold text-red-400 mb-4">Zona de Peligro</h4>
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <button 
                    onClick={() => {
                      if (window.confirm('¿Estás seguro de que quieres cerrar sesión?')) {
                        logout()
                      }
                    }}
                    className="w-full btn-secondary text-red-400 border-red-500/30 hover:bg-red-500/20"
                  >
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
} 