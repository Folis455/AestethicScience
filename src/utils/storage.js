// Sistema de persistencia unificado para todos los datos de la aplicación
import { generateId } from './helpers'

// Claves de almacenamiento
export const STORAGE_KEYS = {
  // Autenticación
  USER_SESSION: 'tensai_user_session',
  
  // Cliente
  DAILY_TRACKING: 'tensai_daily_tracking',
  WORKOUT_HISTORY: 'tensai_workout_history',
  PROGRESS_DATA: 'tensai_progress_data',
  NUTRITION_DATA: 'tensai_nutrition_data',
  USER_PROFILE: 'tensai_user_profile',
  SAVED_ROUTINES: 'tensai_saved_routines',
  ACHIEVEMENTS: 'tensai_achievements',
  USER_SETTINGS: 'tensai_user_settings',
  
  // Trainer
  TRAINER_CLIENTS: 'tensai_trainer_clients',
  CLIENT_ASSIGNMENTS: 'tensai_client_assignments',
  FEEDBACK_MESSAGES: 'tensai_feedback_messages',
  PERSONAL_RECORDS: 'tensai_personal_records' // Nuevo para récords personales
}

// Utilidades de almacenamiento
export const storage = {
  // Función genérica para obtener datos
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.error(`Error getting ${key}:`, error)
      return defaultValue
    }
  },

  // Función genérica para guardar datos
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`Error setting ${key}:`, error)
      return false
    }
  },

  // Función para eliminar datos
  remove: (key) => {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error(`Error removing ${key}:`, error)
      return false
    }
  },

  // Función para limpiar todos los datos
  clear: () => {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key)
      })
      return true
    } catch (error) {
      console.error('Error clearing storage:', error)
      return false
    }
  }
}

// =================== SISTEMA DE TRACKING DIARIO ===================
export const dailyTrackingService = {
  // Obtener tracking del día actual
  getTodayTracking: () => {
    const today = new Date().toISOString().split('T')[0]
    const tracking = storage.get(STORAGE_KEYS.DAILY_TRACKING, {})
    
    return tracking[today] || {
      date: today,
      mood: null,
      sleepHours: null,
      dietAdherence: null,
      workoutCompleted: false,
      notes: '',
      waterIntake: 0,
      weight: null,
      energy: null
    }
  },

  // Guardar tracking del día
  saveTodayTracking: (data) => {
    const today = new Date().toISOString().split('T')[0]
    const tracking = storage.get(STORAGE_KEYS.DAILY_TRACKING, {})
    
    tracking[today] = {
      ...tracking[today],
      ...data,
      date: today,
      updatedAt: new Date().toISOString()
    }
    
    return storage.set(STORAGE_KEYS.DAILY_TRACKING, tracking)
  },

  // Obtener historial de tracking
  getTrackingHistory: (days = 30) => {
    const tracking = storage.get(STORAGE_KEYS.DAILY_TRACKING, {})
    const today = new Date()
    const history = []

    for (let i = 0; i < days; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      if (tracking[dateStr]) {
        history.push(tracking[dateStr])
      }
    }

    return history.reverse() // Orden cronológico
  },

  // Calcular estadísticas
  getWeeklyStats: () => {
    const tracking = storage.get(STORAGE_KEYS.DAILY_TRACKING, {})
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay()) // Lunes de esta semana
    
    let workoutsCompleted = 0
    let totalSleep = 0
    let sleepDays = 0
    const totalWorkouts = 5 // Meta semanal fija
    
    // Contar solo los días de esta semana (lunes a domingo)
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + i)
      const dateStr = date.toISOString().split('T')[0]
      
      if (tracking[dateStr]) {
        if (tracking[dateStr].workoutCompleted) {
          workoutsCompleted++
        }
        if (tracking[dateStr].sleepHours) {
          totalSleep += tracking[dateStr].sleepHours
          sleepDays++
        }
      }
    }
    
    // Calcular adherencia SIN PASAR DEL 100%
    const adherence = Math.min(Math.round((workoutsCompleted / totalWorkouts) * 100), 100)
    const avgSleep = sleepDays > 0 ? Number((totalSleep / sleepDays).toFixed(1)) : 0
    
    return {
      workoutsCompleted: Math.min(workoutsCompleted, totalWorkouts), // No más de 5
      totalWorkouts,
      adherence,
      avgSleep
    }
  }
}

// =================== SISTEMA DE ENTRENAMIENTOS ===================
export const workoutService = {
  // Guardar entrenamiento completado
  saveCompletedWorkout: (workoutData) => {
    const history = storage.get(STORAGE_KEYS.WORKOUT_HISTORY, [])
    const workout = {
      id: generateId(),
      ...workoutData,
      completedAt: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0]
    }
    
    history.unshift(workout) // Agregar al inicio
    storage.set(STORAGE_KEYS.WORKOUT_HISTORY, history)
    
    // Actualizar tracking diario
    dailyTrackingService.saveTodayTracking({ workoutCompleted: true })
    
    return workout
  },

  // Obtener historial de entrenamientos
  getWorkoutHistory: (limit = 50) => {
    const history = storage.get(STORAGE_KEYS.WORKOUT_HISTORY, [])
    return history.slice(0, limit)
  },

  // Obtener estadísticas de entrenamientos CORREGIDAS
  getWorkoutStats: () => {
    const history = workoutService.getWorkoutHistory()
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay())
    
    // Filtrar solo entrenamientos de ESTA semana
    const thisWeek = history.filter(w => {
      const workoutDate = new Date(w.date)
      return workoutDate >= startOfWeek && workoutDate <= today
    })

    const totalCalories = thisWeek.reduce((acc, w) => acc + (w.caloriesBurned || 0), 0)
    const totalTime = thisWeek.reduce((acc, w) => acc + (w.duration || 0), 0)

    return {
      thisWeek: thisWeek.length,
      totalCalories,
      totalTime: Math.round(totalTime / 60 * 10) / 10,
      totalWorkouts: history.length,
      avgDuration: thisWeek.length > 0 ? Math.round(totalTime / thisWeek.length) : 0
    }
  },

  // Guardar/obtener récords personales
  savePersonalRecord: (exercise, weight, reps = null) => {
    const records = storage.get(STORAGE_KEYS.PERSONAL_RECORDS, {})
    const key = exercise.toLowerCase()
    
    if (!records[key] || parseFloat(weight) > parseFloat(records[key].weight)) {
      records[key] = {
        exercise,
        weight,
        reps,
        date: new Date().toISOString()
      }
      storage.set(STORAGE_KEYS.PERSONAL_RECORDS, records)
      return true // Nuevo récord
    }
    return false
  },

  getPersonalRecords: () => {
    return storage.get(STORAGE_KEYS.PERSONAL_RECORDS, {})
  }
}

// =================== SISTEMA DE PROGRESO ===================
export const progressService = {
  // Guardar medida/peso CON FORMATO CORRECTO
  saveProgressEntry: (type, value, notes = '') => {
    const progress = storage.get(STORAGE_KEYS.PROGRESS_DATA, {
      weight: [],
      measurements: [],
      photos: []
    })

    // FORMATEAR VALOR CORRECTAMENTE
    const formattedValue = Number(parseFloat(value).toFixed(1))

    const entry = {
      id: generateId(),
      type,
      value: formattedValue, // VALOR FORMATEADO
      notes,
      date: new Date().toISOString(),
      dateStr: new Date().toISOString().split('T')[0]
    }

    if (type === 'weight') {
      progress.weight.unshift(entry)
      // Actualizar tracking diario también CON FORMATO
      dailyTrackingService.saveTodayTracking({ weight: formattedValue })
    } else if (type.startsWith('measurement_')) {
      progress.measurements.unshift(entry)
    }

    storage.set(STORAGE_KEYS.PROGRESS_DATA, progress)
    return entry
  },

  // Calcular estadísticas de progreso CON FORMATO
  getProgressStats: () => {
    const progress = progressService.getProgressData()
    const weights = progress.weight.slice(0, 10).reverse()
    
    let weightChange = 0
    if (weights.length >= 2) {
      weightChange = Number((weights[weights.length - 1].value - weights[0].value).toFixed(1))
    }

    return {
      currentWeight: weights.length > 0 ? Number(weights[weights.length - 1].value.toFixed(1)) : 0,
      weightChange,
      totalEntries: weights.length,
      photosCount: progress.photos.length
    }
  },

  // Obtener datos de progreso
  getProgressData: (type = null) => {
    const progress = storage.get(STORAGE_KEYS.PROGRESS_DATA, {
      weight: [],
      measurements: [],
      photos: []
    })

    if (type) {
      return progress[type] || []
    }
    return progress
  },

  // Guardar foto de progreso
  saveProgressPhoto: (photoData) => {
    const progress = storage.get(STORAGE_KEYS.PROGRESS_DATA, {
      weight: [],
      measurements: [],
      photos: []
    })

    const photo = {
      id: generateId(),
      ...photoData,
      date: new Date().toISOString(),
      dateStr: new Date().toISOString().split('T')[0]
    }

    progress.photos.unshift(photo)
    storage.set(STORAGE_KEYS.PROGRESS_DATA, progress)
    return photo
  }
}

// =================== SISTEMA DE NUTRICIÓN ===================
export const nutritionService = {
  // Guardar comida del día
  addFoodToMeal: (meal, foodData) => {
    const today = new Date().toISOString().split('T')[0]
    const nutrition = storage.get(STORAGE_KEYS.NUTRITION_DATA, {})
    
    if (!nutrition[today]) {
      nutrition[today] = {
        date: today,
        meals: {
          desayuno: [],
          almuerzo: [],
          snack: [],
          cena: []
        },
        water: 0,
        notes: ''
      }
    }

    const foodEntry = {
      id: generateId(),
      ...foodData,
      addedAt: new Date().toISOString()
    }

    nutrition[today].meals[meal].push(foodEntry)
    storage.set(STORAGE_KEYS.NUTRITION_DATA, nutrition)
    return foodEntry
  },

  // Obtener datos de nutrición del día
  getTodayNutrition: () => {
    const today = new Date().toISOString().split('T')[0]
    const nutrition = storage.get(STORAGE_KEYS.NUTRITION_DATA, {})
    
    return nutrition[today] || {
      date: today,
      meals: {
        desayuno: [],
        almuerzo: [],
        snack: [],
        cena: []
      },
      water: 0,
      notes: ''
    }
  },

  // Calcular macros del día
  getTodayMacros: () => {
    const dayData = nutritionService.getTodayNutrition()
    let totalCalories = 0
    let totalProtein = 0
    let totalCarbs = 0
    let totalFat = 0

    Object.values(dayData.meals).forEach(meal => {
      meal.forEach(food => {
        totalCalories += food.calories || 0
        totalProtein += food.protein || 0
        totalCarbs += food.carbs || 0
        totalFat += food.fat || 0
      })
    })

    return {
      calories: totalCalories,
      protein: totalProtein,
      carbs: totalCarbs,
      fat: totalFat,
      water: dayData.water
    }
  },

  // Actualizar agua
  updateWaterIntake: (amount) => {
    const today = new Date().toISOString().split('T')[0]
    const nutrition = storage.get(STORAGE_KEYS.NUTRITION_DATA, {})
    
    if (!nutrition[today]) {
      nutrition[today] = nutritionService.getTodayNutrition()
    }

    nutrition[today].water = amount
    storage.set(STORAGE_KEYS.NUTRITION_DATA, nutrition)
    return nutrition[today].water
  }
}

// =================== SISTEMA DE PERFIL ===================
export const profileService = {
  // Guardar perfil de usuario
  saveProfile: (profileData) => {
    const profile = storage.get(STORAGE_KEYS.USER_PROFILE, {})
    const updatedProfile = {
      ...profile,
      ...profileData,
      updatedAt: new Date().toISOString()
    }
    
    storage.set(STORAGE_KEYS.USER_PROFILE, updatedProfile)
    return updatedProfile
  },

  // Obtener perfil de usuario
  getProfile: () => {
    return storage.get(STORAGE_KEYS.USER_PROFILE, {
      name: '',
      email: '',
      phone: '',
      birthDate: '',
      height: '',
      goals: [],
      fitnessLevel: 'beginner',
      bio: ''
    })
  },

  // Guardar configuraciones
  saveSettings: (settings) => {
    storage.set(STORAGE_KEYS.USER_SETTINGS, settings)
    return settings
  },

  // Obtener configuraciones
  getSettings: () => {
    return storage.get(STORAGE_KEYS.USER_SETTINGS, {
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
  }
}

// =================== SISTEMA DE LOGROS ===================
export const achievementsService = {
  // Verificar y desbloquear logros
  checkAndUnlockAchievements: () => {
    const achievements = storage.get(STORAGE_KEYS.ACHIEVEMENTS, [])
    const workoutHistory = workoutService.getWorkoutHistory()
    const progressData = progressService.getProgressData()
    const newAchievements = []

    // Logro: Primera semana completa
    if (!achievements.find(a => a.id === 'first-week') && workoutHistory.length >= 5) {
      newAchievements.push({
        id: 'first-week',
        name: 'Primera semana completa',
        description: 'Completaste tu primera semana de entrenamientos',
        icon: '⭐',
        unlockedAt: new Date().toISOString()
      })
    }

    // Logro: 7 días consecutivos
    const last7Days = workoutService.getWorkoutHistory(7)
    if (!achievements.find(a => a.id === 'streak-7') && last7Days.length >= 7) {
      newAchievements.push({
        id: 'streak-7',
        name: '7 días consecutivos',
        description: 'Entrenaste 7 días seguidos sin faltar',
        icon: '🔥',
        unlockedAt: new Date().toISOString()
      })
    }

    // Agregar nuevos logros
    if (newAchievements.length > 0) {
      const allAchievements = [...achievements, ...newAchievements]
      storage.set(STORAGE_KEYS.ACHIEVEMENTS, allAchievements)
    }

    return newAchievements
  },

  // Obtener logros desbloqueados
  getAchievements: () => {
    return storage.get(STORAGE_KEYS.ACHIEVEMENTS, [])
  }
}

// =================== SISTEMA PARA TRAINERS ===================
export const trainerService = {
  // Agregar cliente
  addClient: (clientData) => {
    const clients = storage.get(STORAGE_KEYS.TRAINER_CLIENTS, [])
    const client = {
      id: generateId(),
      ...clientData,
      joinDate: new Date().toISOString(),
      status: 'active',
      createdAt: new Date().toISOString()
    }
    
    clients.push(client)
    storage.set(STORAGE_KEYS.TRAINER_CLIENTS, clients)
    return client
  },

  // Obtener clientes
  getClients: () => {
    return storage.get(STORAGE_KEYS.TRAINER_CLIENTS, [])
  },

  // Actualizar cliente
  updateClient: (clientId, updateData) => {
    const clients = storage.get(STORAGE_KEYS.TRAINER_CLIENTS, [])
    const clientIndex = clients.findIndex(c => c.id === clientId)
    
    if (clientIndex !== -1) {
      clients[clientIndex] = {
        ...clients[clientIndex],
        ...updateData,
        updatedAt: new Date().toISOString()
      }
      storage.set(STORAGE_KEYS.TRAINER_CLIENTS, clients)
      return clients[clientIndex]
    }
    return null
  },

  // Sistema de feedback mejorado
  sendFeedbackMessage: (messageData) => {
    const messages = storage.get(STORAGE_KEYS.FEEDBACK_MESSAGES, [])
    const feedback = {
      id: generateId(),
      ...messageData,
      date: new Date().toISOString(),
      read: false
    }
    
    messages.unshift(feedback)
    storage.set(STORAGE_KEYS.FEEDBACK_MESSAGES, messages)
    return feedback
  },

  // Obtener mensajes de feedback
  getFeedbackMessages: () => {
    return storage.get(STORAGE_KEYS.FEEDBACK_MESSAGES, [])
  },

  // Marcar mensaje como leído
  markMessageAsRead: (messageId) => {
    const messages = storage.get(STORAGE_KEYS.FEEDBACK_MESSAGES, [])
    const messageIndex = messages.findIndex(m => m.id === messageId)
    
    if (messageIndex !== -1) {
      messages[messageIndex].read = true
      storage.set(STORAGE_KEYS.FEEDBACK_MESSAGES, messages)
      return true
    }
    return false
  },

  // Eliminar mensaje
  deleteMessage: (messageId) => {
    const messages = storage.get(STORAGE_KEYS.FEEDBACK_MESSAGES, [])
    const filteredMessages = messages.filter(m => m.id !== messageId)
    storage.set(STORAGE_KEYS.FEEDBACK_MESSAGES, filteredMessages)
    return true
  },

  // Obtener conversación entre dos usuarios
  getConversation: (userId1, userId2) => {
    const messages = storage.get(STORAGE_KEYS.FEEDBACK_MESSAGES, [])
    return messages.filter(m => 
      (m.fromId === userId1 && m.toId === userId2) ||
      (m.fromId === userId2 && m.toId === userId1)
    ).sort((a, b) => new Date(a.date) - new Date(b.date))
  },

  // Sistema de feedback básico (compatibilidad)
  sendFeedback: (fromId, toId, message, type = 'general') => {
    const messages = storage.get(STORAGE_KEYS.FEEDBACK_MESSAGES, [])
    const feedback = {
      id: generateId(),
      fromId,
      toId,
      message,
      type,
      createdAt: new Date().toISOString(),
      read: false
    }
    
    messages.unshift(feedback)
    storage.set(STORAGE_KEYS.FEEDBACK_MESSAGES, messages)
    return feedback
  }
}

// Inicializar datos por defecto si es necesario
export const initializeDefaultData = () => {
  try {
    // Limpiar datos viejos para cargar nueva estructura
    const forceReset = true // FORZAR CARGA DE DATOS CORREGIDOS
    
    // CONFIGURACIÓN BASE COHERENTE
    const BASE_WEIGHT = 78.5 // Peso inicial coherente
    const CURRENT_WEIGHT = 75.2 // Peso actual coherente
    const GOAL_WEIGHT = 72.0 // Objetivo coherente
    const START_DATE = new Date('2024-01-15') // Fecha de inicio del programa
    const TODAY = new Date()
    const DAYS_SINCE_START = Math.floor((TODAY - START_DATE) / (1000 * 60 * 60 * 24))
    
    if (forceReset || !storage.get(STORAGE_KEYS.DAILY_TRACKING)) {
      // Datos de ejemplo para tracking diario con historial COHERENTE
      const trackingHistory = {}
      
      // Generar historial de los últimos 90 días (3 meses)
      for (let i = 0; i < 90; i++) {
        const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        const daysSinceToday = i
        const progressRatio = Math.min(daysSinceToday / 90, 1) // Progreso de 0 a 1
        
        // Peso progresivo realista con variaciones naturales
        const weightProgress = BASE_WEIGHT - ((BASE_WEIGHT - CURRENT_WEIGHT) * (1 - progressRatio))
        const dailyVariation = (Math.random() - 0.5) * 0.3 // ±0.15kg variación natural
        const weight = Number((weightProgress + dailyVariation).toFixed(1))
        
        // Agua en ml (consistente en toda la app)
        const baseWater = 2000 + (Math.random() * 1000) // 2-3L base
        const waterIntake = Math.round(baseWater / 250) * 250 // Múltiplos de 250ml
        
        // Horas de sueño realistas
        const baseSleep = 7.5 + (Math.random() - 0.5) * 2 // 6.5-8.5 horas
        const sleepHours = Number(baseSleep.toFixed(1))
        
        // Patrón de entrenamientos realista (4-5 por semana)
        const isWeekend = new Date(TODAY.getTime() - i * 24 * 60 * 60 * 1000).getDay() % 7 === 0 || 
                         new Date(TODAY.getTime() - i * 24 * 60 * 60 * 1000).getDay() % 7 === 6
        const workoutProbability = isWeekend ? 0.3 : 0.8
        const workoutCompleted = Math.random() < workoutProbability
        
        trackingHistory[date] = {
          date,
          mood: Math.floor(Math.random() * 2) + 4, // 4-5 (bueno-excelente)
          sleepHours: sleepHours,
          dietAdherence: Math.floor(Math.random() * 2) + 3, // 3-4 (bueno-excelente)
          workoutCompleted: workoutCompleted,
          waterIntake: waterIntake, // En ml, consistente
          weight: weight, // Peso coherente y progresivo
          energy: Math.floor(Math.random() * 2) + 4, // 4-5 (bueno-excelente)
          notes: i === 0 ? 'Excelente día! Nuevo récord en sentadillas 💪' : 
                 i === 2 ? 'Día de descanso activo - Caminata de 45 min' :
                 i === 5 ? 'Sesión intensa de piernas, me siento más fuerte' :
                 i === 7 ? 'Primer mes completado! Veo cambios en el espejo' :
                 i === 14 ? 'Semana perfecta de entrenamientos 🔥' :
                 i === 21 ? 'Progreso notable en press de banca' :
                 i === 30 ? 'Un mes sin faltar al gym! 🏆' :
                 i === 45 ? 'Midiendo progresos - muy motivado' :
                 i === 60 ? 'Dos meses de disciplina constante' : ''
        }
      }
      
      storage.set(STORAGE_KEYS.DAILY_TRACKING, trackingHistory)
    }

    // Inicializar historial de entrenamientos con datos COHERENTES Y DETALLADOS
    if (forceReset || !storage.get(STORAGE_KEYS.WORKOUT_HISTORY)) {
      const workoutHistory = [
        // PUSH DAY - HOY
        {
          id: 'workout-1',
          name: 'Push Day - Pecho, Hombros y Tríceps',
          date: new Date().toISOString(),
          duration: 72,
          completed: true,
          type: 'strength',
          bodyParts: ['pecho', 'hombros', 'triceps'],
          exercises: [
            { name: 'Press de banca con barra', sets: 4, reps: [8, 6, 6, 5], weight: [80, 85, 85, 90], restTime: 180, notes: '¡Nuevo récord! 90kg x 5' },
            { name: 'Press inclinado con mancuernas', sets: 4, reps: [8, 8, 7, 6], weight: [35, 35, 37.5, 37.5], restTime: 120 },
            { name: 'Aperturas con mancuernas', sets: 3, reps: [12, 10, 10], weight: [22.5, 25, 25], restTime: 90, notes: 'Excelente conexión mente-músculo' },
            { name: 'Press militar con barra', sets: 4, reps: [8, 8, 6, 6], weight: [50, 50, 55, 55], restTime: 150 },
            { name: 'Elevaciones laterales', sets: 4, reps: [12, 12, 10, 8], weight: [12.5, 12.5, 15, 15], restTime: 60 },
            { name: 'Press francés con barra Z', sets: 3, reps: [10, 8, 8], weight: [35, 40, 40], restTime: 90 },
            { name: 'Fondos en paralelas', sets: 3, reps: [12, 10, 8], weight: ['Peso corporal', '+5kg', '+5kg'], restTime: 120 }
          ],
          caloriesBurned: 425,
          notes: 'Sesión increíble! Nuevo récord en press de banca. Técnica muy sólida en todos los ejercicios.',
          personalRecords: [{ exercise: 'Press de banca', weight: 90, reps: 5 }]
        },
        
        // PULL DAY - AYER
        {
          id: 'workout-2',
          name: 'Pull Day - Espalda y Bíceps',
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          duration: 68,
          completed: true,
          type: 'strength',
          bodyParts: ['espalda', 'biceps'],
          exercises: [
            { name: 'Dominadas agarre pronado', sets: 4, reps: [8, 7, 6, 5], weight: ['Peso corporal'], restTime: 180, notes: 'Mejorando la técnica' },
            { name: 'Remo con barra pronado', sets: 4, reps: [8, 8, 6, 6], weight: [70, 70, 75, 75], restTime: 150 },
            { name: 'Jalón al pecho agarre ancho', sets: 4, reps: [10, 10, 8, 8], weight: [60, 60, 65, 65], restTime: 120 },
            { name: 'Remo con mancuerna a una mano', sets: 3, reps: [10, 10, 10], weight: [37.5, 37.5, 40], restTime: 90 },
            { name: 'Curl con barra Z', sets: 4, reps: [10, 8, 8, 6], weight: [35, 37.5, 37.5, 40], restTime: 90 },
            { name: 'Curl martillo con mancuernas', sets: 3, reps: [12, 10, 8], weight: [17.5, 20, 22.5], restTime: 60 },
            { name: 'Curl concentrado', sets: 2, reps: [12, 10], weight: [15, 17.5], restTime: 60 }
          ],
          caloriesBurned: 390,
          notes: 'Excelente conexión mente-músculo en todos los remos. Trabajando en mejorar el rango de movimiento.'
        },

        // LEG DAY - HACE 3 DÍAS
        {
          id: 'workout-3',
          name: 'Leg Day - Piernas y Glúteos',
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          duration: 85,
          completed: true,
          type: 'strength',
          bodyParts: ['cuadriceps', 'gluteos', 'femorales', 'gemelos'],
          exercises: [
            { name: 'Sentadilla trasera con barra', sets: 5, reps: [8, 8, 6, 6, 4], weight: [100, 100, 110, 110, 120], restTime: 240, notes: 'Nuevo récord! Profundidad perfecta' },
            { name: 'Peso muerto rumano', sets: 4, reps: [8, 8, 6, 6], weight: [90, 90, 100, 100], restTime: 180 },
            { name: 'Prensa de piernas 45°', sets: 4, reps: [12, 12, 10, 8], weight: [180, 200, 220, 240], restTime: 120 },
            { name: 'Zancadas búlgaras', sets: 3, reps: [10, 10, 8], weight: [25, 25, 30], restTime: 90, notes: 'Por pierna' },
            { name: 'Extensión de cuádriceps', sets: 3, reps: [15, 12, 10], weight: [50, 55, 60], restTime: 90 },
            { name: 'Curl femoral acostado', sets: 3, reps: [12, 10, 10], weight: [40, 45, 45], restTime: 90 },
            { name: 'Elevaciones de gemelos sentado', sets: 4, reps: [15, 15, 12, 12], weight: [60, 60, 70, 70], restTime: 60 },
            { name: 'Elevaciones de gemelos de pie', sets: 3, reps: [20, 18, 15], weight: [80, 90, 100], restTime: 90 }
          ],
          caloriesBurned: 485,
          notes: 'Día intensísimo de piernas! Nuevo récord en sentadillas. Las piernas temblaban al final pero valió la pena.',
          personalRecords: [{ exercise: 'Sentadilla trasera', weight: 120, reps: 4 }]
        },

        // CARDIO - HACE 4 DÍAS
        {
          id: 'workout-4',
          name: 'Cardio HIIT + Core',
          date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
          duration: 35,
          completed: true,
          type: 'cardio',
          bodyParts: ['core', 'cardio'],
          exercises: [
            { name: 'Calentamiento en cinta', sets: 1, reps: ['10 min'], weight: [], restTime: 0, notes: 'Ritmo progresivo 6-8 km/h' },
            { name: 'Burpees', sets: 4, reps: [15, 12, 10, 8], weight: [], restTime: 60, notes: 'HIIT - máxima intensidad' },
            { name: 'Mountain climbers', sets: 4, reps: [30, 25, 20, 15], weight: [], restTime: 45 },
            { name: 'Plancha abdominal', sets: 3, reps: ['60s', '45s', '30s'], weight: [], restTime: 60 },
            { name: 'Russian twists', sets: 3, reps: [25, 20, 15], weight: [10], restTime: 45 },
            { name: 'Bicicleta abdominal', sets: 3, reps: [40, 30, 20], weight: [], restTime: 45 }
          ],
          caloriesBurned: 320,
          notes: 'Sesión de cardio intensa! Sudé muchísimo. El core está cada vez más fuerte.'
        },

        // UPPER BODY - HACE 6 DÍAS
        {
          id: 'workout-5',
          name: 'Upper Body Power',
          date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
          duration: 78,
          completed: true,
          type: 'strength',
          bodyParts: ['pecho', 'espalda', 'hombros', 'brazos'],
          exercises: [
            { name: 'Press de banca inclinado', sets: 4, reps: [8, 8, 6, 6], weight: [70, 75, 80, 80], restTime: 150 },
            { name: 'Remo en polea baja', sets: 4, reps: [10, 10, 8, 8], weight: [70, 75, 80, 80], restTime: 120 },
            { name: 'Press militar con mancuernas', sets: 3, reps: [10, 8, 8], weight: [22.5, 25, 25], restTime: 120 },
            { name: 'Dominadas agarre supino', sets: 3, reps: [6, 5, 4], weight: ['Peso corporal'], restTime: 180 },
            { name: 'Dips en máquina', sets: 3, reps: [12, 10, 8], weight: [60, 65, 70], restTime: 90 },
            { name: 'Curl alternado con mancuernas', sets: 3, reps: [12, 10, 10], weight: [17.5, 20, 20], restTime: 75 },
            { name: 'Extensión de tríceps en polea', sets: 3, reps: [12, 10, 8], weight: [35, 40, 45], restTime: 75 }
          ],
          caloriesBurned: 410,
          notes: 'Sesión de fuerza general muy buena. Sintiendo que estoy más fuerte cada semana.'
        }
      ]
      
      storage.set(STORAGE_KEYS.WORKOUT_HISTORY, workoutHistory)
    }

    // Inicializar datos de progreso COHERENTES Y COMPLETOS
    if (forceReset || !storage.get(STORAGE_KEYS.PROGRESS_DATA)) {
      const weightData = []
      const measurementData = []
      const photosData = []
      
      // DATOS DE PESO COHERENTES (cada semana durante 3 meses)
      for (let i = 0; i < 12; i++) { // 12 semanas
        const weeksAgo = i * 7
        const date = new Date(Date.now() - weeksAgo * 24 * 60 * 60 * 1000)
        const progressRatio = i / 11 // 0 a 1 (más reciente a más antiguo)
        
        // Progreso de peso realista y consistente
        const targetWeight = BASE_WEIGHT - ((BASE_WEIGHT - CURRENT_WEIGHT) * (1 - progressRatio))
        const weeklyVariation = (Math.random() - 0.5) * 0.2 // Variación semanal menor
        const finalWeight = Number((targetWeight + weeklyVariation).toFixed(1))
        
        weightData.push({
          id: `weight-${i}`,
          type: 'weight',
          value: finalWeight,
          date: date.toISOString(),
          dateStr: date.toISOString().split('T')[0],
          notes: i === 0 ? '¡Meta de la semana alcanzada! 🎯' : 
                 i === 2 ? 'Progreso constante, muy motivado' :
                 i === 4 ? 'Semana de definición notable' :
                 i === 6 ? 'Punto medio del programa - ¡vamos bien!' :
                 i === 8 ? 'Cambios visibles en el espejo' :
                 i === 10 ? 'Primeras semanas de adaptación' : ''
        })
      }

      // MEDIDAS CORPORALES COMPLETAS Y REALISTAS
      const bodyParts = [
        { type: 'chest', name: 'Pecho', baseValue: 102, change: 1.5 },        // +1.5cm
        { type: 'waist', name: 'Cintura', baseValue: 84, change: -3.2 },      // -3.2cm 
        { type: 'bicep_right', name: 'Bícep derecho', baseValue: 37, change: 1.8 },   // +1.8cm
        { type: 'bicep_left', name: 'Bícep izquierdo', baseValue: 36.8, change: 1.7 }, // +1.7cm
        { type: 'forearm_right', name: 'Antebrazo derecho', baseValue: 28, change: 0.8 }, // +0.8cm
        { type: 'forearm_left', name: 'Antebrazo izquierdo', baseValue: 27.8, change: 0.7 }, // +0.7cm
        { type: 'thigh_right', name: 'Muslo derecho', baseValue: 58, change: 2.2 },   // +2.2cm
        { type: 'thigh_left', name: 'Muslo izquierdo', baseValue: 57.8, change: 2.1 }, // +2.1cm
        { type: 'calf_right', name: 'Pantorrilla derecha', baseValue: 37, change: 1.0 }, // +1.0cm
        { type: 'calf_left', name: 'Pantorrilla izquierda', baseValue: 36.8, change: 0.9 }, // +0.9cm
        { type: 'shoulders', name: 'Hombros', baseValue: 118, change: 2.5 },  // +2.5cm
        { type: 'neck', name: 'Cuello', baseValue: 38, change: 0.5 },         // +0.5cm
        { type: 'wrist_right', name: 'Muñeca derecha', baseValue: 17.2, change: 0.1 }, // +0.1cm
        { type: 'wrist_left', name: 'Muñeca izquierda', baseValue: 17.1, change: 0.1 }  // +0.1cm
      ]

      // Generar medidas para las últimas 8 semanas
      bodyParts.forEach(part => {
        for (let week = 0; week < 8; week++) {
          const weeksAgo = week * 7
          const date = new Date(Date.now() - weeksAgo * 24 * 60 * 60 * 1000)
          const progressRatio = week / 7 // 0 a 1
          
          // Progreso gradual con variación natural
          const currentValue = part.baseValue + (part.change * (1 - progressRatio))
          const naturalVariation = (Math.random() - 0.5) * 0.3 // ±0.15cm
          const finalValue = Number((currentValue + naturalVariation).toFixed(1))
          
          measurementData.push({
            id: `${part.type}-${week}`,
            type: part.type,
            bodyPart: part.name,
            value: finalValue,
            date: date.toISOString(),
            dateStr: date.toISOString().split('T')[0],
            notes: week === 0 && (part.type === 'chest' || part.type === 'bicep_right' || part.type === 'thigh_right') ? 
                   `Crecimiento notable en ${part.name.toLowerCase()}` : 
                   week === 2 && part.type === 'waist' ? 'Reducción significativa - ¡bien!' : 
                   week === 4 && part.type === 'shoulders' ? 'Hombros más anchos y definidos' : ''
          })
        }
      })

      // FOTOS DE PROGRESO REALISTAS
      const photoTypes = ['front', 'side', 'back']
      const photoWeeks = [0, 2, 4, 6, 8] // Cada 2 semanas
      
      photoWeeks.forEach(week => {
        photoTypes.forEach(type => {
          const date = new Date(Date.now() - week * 7 * 24 * 60 * 60 * 1000)
          photosData.push({
            id: `photo-${type}-${week}`,
            url: `https://via.placeholder.com/300x400/1a1a1a/f59e0b?text=Semana+${12-week}+${type}`,
            type: type,
            date: date.toISOString(),
            dateStr: date.toISOString().split('T')[0],
            notes: week === 0 ? `Vista ${type} - Progreso actual` :
                   week === 4 ? `Vista ${type} - Punto medio del programa` :
                   week === 8 ? `Vista ${type} - Fotos iniciales` : `Vista ${type} - Semana ${12-week}`
          })
        })
      })

      storage.set(STORAGE_KEYS.PROGRESS_DATA, {
        weight: weightData.reverse(), // Orden cronológico
        measurements: measurementData.reverse(),
        photos: photosData.reverse()
      })
    }

    // DATOS DE NUTRICIÓN COHERENTES Y DETALLADOS
    if (forceReset || !storage.get(STORAGE_KEYS.NUTRITION_DATA)) {
      const nutritionData = {}
      
      // Generar datos de nutrición para los últimos 7 días
      for (let i = 0; i < 7; i++) {
        const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        const isWeekend = new Date(Date.now() - i * 24 * 60 * 60 * 1000).getDay() % 7 === 0 || 
                         new Date(Date.now() - i * 24 * 60 * 60 * 1000).getDay() % 7 === 6
        
        // Menús diferentes para días de entrenamiento vs descanso
        const isTrainingDay = !isWeekend && Math.random() > 0.2
        const calorieTarget = isTrainingDay ? 2400 : 2100
        
        nutritionData[date] = {
          date,
          meals: {
            desayuno: isTrainingDay ? [
              { name: 'Avena con plátano y nueces', calories: 350, protein: 14, carbs: 52, fat: 12, amount: '80g avena + 1 plátano + 20g nueces' },
              { name: 'Huevos revueltos', calories: 180, protein: 16, carbs: 2, fat: 12, amount: '2 huevos enteros' },
              { name: 'Café con leche descremada', calories: 45, protein: 4, carbs: 6, fat: 0, amount: '1 taza' }
            ] : [
              { name: 'Tostadas integrales con palta', calories: 280, protein: 8, carbs: 32, fat: 14, amount: '2 tostadas + 1/2 palta' },
              { name: 'Yogur griego natural', calories: 130, protein: 15, carbs: 8, fat: 5, amount: '150g' },
              { name: 'Café negro', calories: 5, protein: 0, carbs: 1, fat: 0, amount: '1 taza' }
            ],
            
            almuerzo: [
              { name: 'Pechuga de pollo a la plancha', calories: 300, protein: 40, carbs: 0, fat: 12, amount: '180g' },
              { name: 'Arroz integral', calories: 220, protein: 6, carbs: 44, fat: 2, amount: '60g crudo' },
              { name: 'Ensalada mixta', calories: 80, protein: 3, carbs: 12, fat: 3, amount: 'lechuga, tomate, pepino + aceite oliva' },
              { name: 'Brócoli al vapor', calories: 55, protein: 6, carbs: 8, fat: 1, amount: '150g' }
            ],
            
            snack: isTrainingDay ? [
              { name: 'Batido post-entreno', calories: 280, protein: 35, carbs: 25, fat: 3, amount: '1 scoop whey + plátano + agua' },
              { name: 'Almendras', calories: 160, protein: 6, carbs: 6, fat: 14, amount: '20 unidades' }
            ] : [
              { name: 'Manzana con mantequilla de maní', calories: 190, protein: 4, carbs: 28, fat: 8, amount: '1 manzana + 1 cdta mantequilla' },
              { name: 'Té verde', calories: 0, protein: 0, carbs: 0, fat: 0, amount: '1 taza' }
            ],
            
            cena: [
              { name: 'Salmón a la plancha', calories: 280, protein: 35, carbs: 0, fat: 15, amount: '150g' },
              { name: 'Batata asada', calories: 160, protein: 3, carbs: 35, fat: 1, amount: '200g' },
              { name: 'Espinacas salteadas', calories: 45, protein: 4, carbs: 5, fat: 2, amount: '100g + ajo + aceite oliva' },
              { name: 'Ensalada de rúcula', calories: 25, protein: 2, carbs: 3, fat: 1, amount: '50g + limón' }
            ]
          },
          waterIntake: 2000 + Math.floor(Math.random() * 1000), // 2-3L en ml
          notes: i === 0 ? 'Día perfecto de alimentación! Me siento con mucha energía' :
                 i === 1 ? 'Post-entreno me dio mucha hambre, agregué un snack extra' :
                 i === 3 ? 'Día de descanso, comí más liviano' : ''
        }
      }
      
      storage.set(STORAGE_KEYS.NUTRITION_DATA, nutritionData)
    }

    // Inicializar récords personales
    if (forceReset || !storage.get(STORAGE_KEYS.PERSONAL_RECORDS)) {
      const personalRecords = {
        'Press de banca': { weight: 85, reps: 6, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
        'Sentadilla trasera': { weight: 110, reps: 6, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
        'Peso muerto': { weight: 125, reps: 5, date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
        'Press militar': { weight: 65, reps: 6, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
        'Dominadas': { weight: 'Peso corporal', reps: 8, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
        'Remo con barra': { weight: 75, reps: 6, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() }
      }
      
      storage.set(STORAGE_KEYS.PERSONAL_RECORDS, personalRecords)
    }

    // Inicializar rutinas guardadas basadas en ciencia (Schoenfeld)
    if (forceReset || !storage.get(STORAGE_KEYS.SAVED_ROUTINES)) {
      const scientificRoutines = [
        {
          id: 'ppl-schoenfeld',
          name: 'PPL Científico (Schoenfeld)',
          description: 'Rutina Push/Pull/Legs basada en los principios de Brad Schoenfeld para maximizar hipertrofia',
          goal: 'Hipertrofia',
          level: 'Intermedio',
          frequency: 6, // 6 días por semana, 2x frecuencia
          duration: 75,
          muscleGroups: ['Pecho', 'Espalda', 'Piernas', 'Hombros'],
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          workouts: [
            {
              day: 'Push Day 1',
              exercises: [
                { name: 'Press de banca', sets: 4, reps: '6-8', restTime: '3-4 min', muscleGroup: 'Pecho', notes: 'Compuesto principal' },
                { name: 'Press inclinado con mancuernas', sets: 3, reps: '8-10', restTime: '2-3 min', muscleGroup: 'Pecho', notes: 'Enfoque fibras superiores' },
                { name: 'Aperturas en cable', sets: 3, reps: '12-15', restTime: '90 seg', muscleGroup: 'Pecho', notes: 'Aislamiento, tensión constante' },
                { name: 'Press militar', sets: 4, reps: '6-8', restTime: '3 min', muscleGroup: 'Hombros', notes: 'Compuesto principal' },
                { name: 'Elevaciones laterales', sets: 4, reps: '12-15', restTime: '60 seg', muscleGroup: 'Hombros', notes: 'Aislamiento deltoides medio' },
                { name: 'Fondos en paralelas', sets: 3, reps: '8-12', restTime: '2 min', muscleGroup: 'Tríceps', notes: 'Compuesto para tríceps' },
                { name: 'Press francés', sets: 3, reps: '10-12', restTime: '90 seg', muscleGroup: 'Tríceps', notes: 'Aislamiento cabeza larga' }
              ]
            },
            {
              day: 'Pull Day 1',
              exercises: [
                { name: 'Dominadas', sets: 4, reps: '6-10', restTime: '3 min', muscleGroup: 'Espalda', notes: 'Compuesto principal' },
                { name: 'Remo con barra', sets: 4, reps: '6-8', restTime: '3 min', muscleGroup: 'Espalda', notes: 'Enfoque grosor' },
                { name: 'Jalón al pecho', sets: 3, reps: '8-10', restTime: '2 min', muscleGroup: 'Espalda', notes: 'Patrón de tracción vertical' },
                { name: 'Remo con mancuerna', sets: 3, reps: '10-12', restTime: '90 seg', muscleGroup: 'Espalda', notes: 'Unilateral, ROM completo' },
                { name: 'Encogimientos con mancuernas', sets: 3, reps: '12-15', restTime: '90 seg', muscleGroup: 'Trapecios', notes: 'Aislamiento trapecios' },
                { name: 'Curl con barra', sets: 4, reps: '8-10', restTime: '90 seg', muscleGroup: 'Bíceps', notes: 'Compuesto para bíceps' },
                { name: 'Curl martillo', sets: 3, reps: '10-12', restTime: '60 seg', muscleGroup: 'Bíceps', notes: 'Enfoque braquial' }
              ]
            },
            {
              day: 'Leg Day 1',
              exercises: [
                { name: 'Sentadilla trasera', sets: 4, reps: '6-8', restTime: '4 min', muscleGroup: 'Cuádriceps', notes: 'Compuesto principal' },
                { name: 'Peso muerto rumano', sets: 4, reps: '8-10', restTime: '3 min', muscleGroup: 'Femorales', notes: 'Patrón de bisagra cadera' },
                { name: 'Prensa de piernas', sets: 3, reps: '12-15', restTime: '2 min', muscleGroup: 'Cuádriceps', notes: 'Volumen adicional cuádriceps' },
                { name: 'Curl femoral acostado', sets: 3, reps: '10-12', restTime: '90 seg', muscleGroup: 'Femorales', notes: 'Aislamiento femorales' },
                { name: 'Extensión de cuádriceps', sets: 3, reps: '12-15', restTime: '90 seg', muscleGroup: 'Cuádriceps', notes: 'Aislamiento cuádriceps' },
                { name: 'Elevaciones de gemelos', sets: 4, reps: '15-20', restTime: '60 seg', muscleGroup: 'Gemelos', notes: 'Alto volumen' },
                { name: 'Caminata de granjero', sets: 3, reps: '20 metros', restTime: '2 min', muscleGroup: 'Core', notes: 'Funcional core' }
              ]
            }
          ],
          notes: 'Rutina de 6 días basada en evidencia científica. 10-20 series por grupo muscular por semana. Frecuencia 2x por grupo muscular.'
        },
        {
          id: 'upper-lower-science',
          name: 'Upper/Lower Científico',
          description: 'División tren superior/inferior optimizada según investigación de hipertrofia',
          goal: 'Hipertrofia',
          level: 'Intermedio-Avanzado',
          frequency: 4,
          duration: 80,
          muscleGroups: ['Pecho', 'Espalda', 'Hombros', 'Brazos', 'Piernas'],
          createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          workouts: [
            {
              day: 'Upper Body 1',
              exercises: [
                { name: 'Press de banca', sets: 4, reps: '6-8', restTime: '3-4 min', muscleGroup: 'Pecho' },
                { name: 'Remo con barra', sets: 4, reps: '6-8', restTime: '3 min', muscleGroup: 'Espalda' },
                { name: 'Press militar', sets: 3, reps: '8-10', restTime: '2-3 min', muscleGroup: 'Hombros' },
                { name: 'Dominadas', sets: 3, reps: '8-12', restTime: '2-3 min', muscleGroup: 'Espalda' },
                { name: 'Press inclinado con mancuernas', sets: 3, reps: '10-12', restTime: '2 min', muscleGroup: 'Pecho' },
                { name: 'Curl con barra', sets: 3, reps: '10-12', restTime: '90 seg', muscleGroup: 'Bíceps' },
                { name: 'Fondos en paralelas', sets: 3, reps: '10-15', restTime: '90 seg', muscleGroup: 'Tríceps' }
              ]
            },
            {
              day: 'Lower Body 1',
              exercises: [
                { name: 'Sentadilla trasera', sets: 4, reps: '6-8', restTime: '4-5 min', muscleGroup: 'Cuádriceps' },
                { name: 'Peso muerto', sets: 4, reps: '5-6', restTime: '4-5 min', muscleGroup: 'Femorales' },
                { name: 'Sentadilla búlgara', sets: 3, reps: '10-12 c/u', restTime: '2 min', muscleGroup: 'Cuádriceps' },
                { name: 'Curl femoral acostado', sets: 3, reps: '12-15', restTime: '90 seg', muscleGroup: 'Femorales' },
                { name: 'Prensa de piernas', sets: 3, reps: '15-20', restTime: '2 min', muscleGroup: 'Cuádriceps' },
                { name: 'Elevaciones de gemelos', sets: 4, reps: '15-20', restTime: '60 seg', muscleGroup: 'Gemelos' },
                { name: 'Plancha', sets: 3, reps: '30-60 seg', restTime: '60 seg', muscleGroup: 'Core' }
              ]
            }
          ],
          notes: 'Rutina de 4 días. Alta intensidad en compuestos, volumen moderado-alto. Ideal para fuerza e hipertrofia.'
        }
      ]
      
      storage.set(STORAGE_KEYS.SAVED_ROUTINES, scientificRoutines)
    }

    // Inicializar logros desbloqueados
    if (forceReset || !storage.get(STORAGE_KEYS.ACHIEVEMENTS)) {
      const achievements = [
        {
          id: 'first-week',
          name: 'Primera semana completa',
          description: 'Completaste tu primera semana de entrenamientos',
          icon: '⭐',
          unlockedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'Consistencia'
        },
        {
          id: 'streak-7',
          name: '7 días consecutivos',
          description: 'Entrenaste 7 días seguidos sin faltar',
          icon: '🔥',
          unlockedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'Constancia'
        },
        {
          id: 'pr-bench',
          name: 'Récord en Press de Banca',
          description: 'Estableciste un nuevo récord personal',
          icon: '💪',
          unlockedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'Fuerza'
        },
        {
          id: 'weight-goal',
          name: 'Meta de peso alcanzada',
          description: 'Llegaste a tu objetivo de peso semanal',
          icon: '🎯',
          unlockedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'Progreso'
        },
        {
          id: 'nutrition-week',
          name: 'Semana nutricional perfecta',
          description: 'Registraste todas tus comidas durante una semana',
          icon: '🥗',
          unlockedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          category: 'Nutrición'
        }
      ]
      
      storage.set(STORAGE_KEYS.ACHIEVEMENTS, achievements)
    }

    // Inicializar mensajes de feedback ricos
    if (forceReset || !storage.get(STORAGE_KEYS.FEEDBACK_MESSAGES)) {
      const feedbackMessages = [
        {
          id: 'msg-1',
          type: 'progress',
          from: 'Tensai',
          fromId: 'trainer-1',
          fromType: 'trainer',
          to: 'Cliente',
          toId: 'client-demo',
          toType: 'client',
          subject: 'Excelente progreso esta semana - Análisis detallado',
          message: '¡Felicitaciones! He revisado tu progreso y estoy muy impresionado. Has sido muy consistente con los entrenamientos y se nota en las mediciones.\n\n📊 Métricas de la semana:\n• Adherencia: 85% (¡Excelente!)\n• Peso: -0.5kg manteniendo masa muscular\n• Récord personal en press de banca: 85kg x 6\n• Entrenamientos completados: 4/5\n\n💪 Lo que está funcionando muy bien:\n- Tu técnica en sentadillas ha mejorado notablemente\n- La progresión en press de banca es consistente\n- Tu registro nutricional es muy detallado\n\n🎯 Objetivos para la próxima semana:\n- Mantener la consistencia actual\n- Enfocarnos en mejorar la profundidad en sentadillas\n- Aumentar ligeramente las calorías en días de entrenamiento\n\n¡Sigue así! Tu dedicación es inspiradora y estoy seguro de que alcanzarás todos tus objetivos. 💪',
          rating: 5,
          date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          read: false,
          attachments: ['analisis_semanal_12.pdf'],
          category: 'progress',
          replyTo: null
        },
        {
          id: 'msg-2',
          type: 'motivation',
          from: 'Tensai',
          fromId: 'trainer-1',
          fromType: 'trainer',
          to: 'Cliente',
          toId: 'client-demo',
          toType: 'client',
          subject: 'Reflexión sobre tu transformación',
          message: 'He estado revisando tu progreso desde que empezamos hace 3 meses y quería compartir algunas reflexiones contigo.\n\n🌟 Tu transformación no es solo física:\n\nCuando empezamos, recuerdo que tenías dudas sobre si podrías ser consistente. Hoy, 3 meses después, has completado el 87% de tus entrenamientos programados. Eso es extraordinario.\n\n📈 Logros destacados:\n• Has perdido 3.2kg de grasa manteniendo masa muscular\n• Tus récords personales han aumentado en todos los ejercicios principales\n• Tu conocimiento sobre nutrición ha crecido exponencialmente\n• Has desarrollado una mentalidad de crecimiento impresionante\n\n🔥 Lo que más me impresiona es tu actitud. Cada vez que enfrentas un desafío, lo ves como una oportunidad de crecer. Esa mentalidad te llevará muy lejos, no solo en el gimnasio, sino en la vida.\n\nRecuerda: cada día de entrenamiento te acerca más a la mejor versión de ti mismo. Tu dedicación es inspiradora y estoy orgulloso de ser parte de tu viaje.\n\n¡Eres imparable! 💪🚀',
          rating: null,
          date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          read: true,
          attachments: [],
          category: 'motivation',
          replyTo: null
        },
        {
          id: 'msg-3',
          type: 'question',
          from: 'Cliente Demo',
          fromId: 'client-demo',
          fromType: 'client',
          to: 'Tensai',
          toId: 'trainer-1',
          toType: 'trainer',
          subject: 'Consulta sobre técnica en peso muerto',
          message: 'Hola Tensai,\n\nTengo una consulta sobre mi técnica en peso muerto. En la última sesión sentí que no estaba activando bien los glúteos y femorales, y toda la tensión se iba a la espalda baja.\n\n🤔 Específicamente:\n• ¿Debería enfocarme más en "sentarme hacia atrás" en la fase excéntrica?\n• ¿Es normal sentir más tensión en los erectores espinales?\n• ¿Recomiendas algún ejercicio accesorio para mejorar la activación de glúteos?\n\nHe estado practicando con peso liviano pero quiero asegurarme de que mi patrón de movimiento sea correcto antes de seguir progresando en carga.\n\n¡Gracias por tu tiempo y dedicación! 🙏',
          rating: null,
          date: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          read: true,
          attachments: [],
          category: 'question',
          replyTo: null
        },
        {
          id: 'msg-4',
          type: 'general',
          from: 'Tensai',
          fromId: 'trainer-1',
          fromType: 'trainer',
          to: 'Cliente',
          toId: 'client-demo',
          toType: 'client',
          subject: 'Respuesta: Técnica en peso muerto',
          message: '¡Excelente pregunta! Me alegra que seas tan consciente de tu técnica. El peso muerto es un ejercicio fantástico pero requiere precisión.\n\n🎯 Sobre tu consulta:\n\n1️⃣ **"Sentarse hacia atrás"**: Exacto, pero piénsalo más como "empujar las caderas hacia atrás" mientras mantienes el pecho alto. La sensación debe ser como si fueras a sentarte en una silla lejana.\n\n2️⃣ **Tensión en erectores**: Es normal sentir algo de trabajo en la espalda baja, ya que estabilizan la columna. Sin embargo, la fuerza principal debe venir de glúteos y femorales. Si sientes demasiada tensión ahí, probablemente tu torso se está inclinando demasiado hacia adelante.\n\n3️⃣ **Ejercicios accesorios recomendados**:\n• Hip thrust con barra (3x12-15)\n• Peso muerto rumano con mancuernas (3x10-12)\n• Glute bridge isométrico (3x30 segundos)\n• Activación de glúteos con banda elástica pre-entrenamiento\n\n💡 **Tip técnico**: Antes de levantar, imagina que estás "empujando el suelo con los pies" en lugar de "levantar la barra". Esto ayuda a activar mejor la cadena posterior.\n\n¿Te parece si en la próxima sesión revisamos tu técnica paso a paso? Podemos filmar un par de series para analizar juntos.\n\n¡Sigue con esa mentalidad de mejora continua! 💪',
          rating: null,
          date: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          read: false,
          attachments: [],
          category: 'general',
          replyTo: 'msg-3'
        },
        {
          id: 'msg-5',
          type: 'concern',
          from: 'Cliente Demo',
          fromId: 'client-demo',
          fromType: 'client',
          to: 'Tensai',
          toId: 'trainer-1',
          toType: 'trainer',
          subject: 'Molestia en rodilla derecha post-sentadillas',
          message: 'Hola,\n\nQuería consultarte sobre una molestia que he estado sintiendo en la rodilla derecha después de las sesiones de sentadillas.\n\n⚠️ Detalles de la molestia:\n• Aparece unas 2-3 horas después del entrenamiento\n• Es más como rigidez que dolor agudo (3/10 en escala de dolor)\n• Se alivia con movimiento suave y estiramientos\n• No hay hinchazón ni calor\n• Desaparece completamente al día siguiente\n\n📋 Contexto:\n• Llevo 2 semanas notándolo\n• Solo ocurre después de sentadillas, no con otros ejercicios\n• He estado progresando en peso (ahora 110kg x 6)\n• Mi técnica se siente sólida, pero quizás algo está off\n\n¿Debo modificar algo en mi técnica? ¿Reducir el peso temporalmente? ¿Agregar algún calentamiento específico?\n\nPrefiero ser preventivo antes que lamentarme después. ¡Gracias!',
          rating: null,
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          read: true,
          attachments: [],
          category: 'concern',
          replyTo: null
        },
        {
          id: 'msg-6',
          type: 'general',
          from: 'Cliente Demo',
          fromId: 'client-demo',
          fromType: 'client',
          to: 'Tensai',
          toId: 'trainer-1',
          toType: 'trainer',
          subject: '¡Gracias por el análisis detallado!',
          message: '¡Tensai, muchísimas gracias por el análisis tan detallado de esta semana!\n\nLeer tu feedback me motiva enormemente. Es increíble tener a alguien que no solo ve los números, sino que entiende el esfuerzo y la dedicación que hay detrás.\n\n🙏 Me encanta que notes los pequeños detalles:\n• La mejora en la técnica de sentadillas\n• La consistencia en el registro nutricional\n• El progreso en press de banca\n\nRealmente me ayuda a mantenerme enfocado y motivado. A veces uno no se da cuenta de su propio progreso hasta que alguien más lo señala.\n\n📈 Sobre los objetivos de la próxima semana:\n• Voy a trabajar en la profundidad de las sentadillas como mencionaste\n• Implementaré el aumento calórico en días de entrenamiento\n• Mantendré la consistencia que tanto me has elogiado\n\n¿Podrías enviarme algunos ejercicios de movilidad específicos para mejorar la profundidad en sentadillas? Siento que a veces me limita un poco la flexibilidad en los tobillos.\n\n¡Gracias por ser un entrenador tan comprometido! Tu acompañamiento hace toda la diferencia. 💪',
          rating: 5,
          date: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          read: false,
          attachments: [],
          category: 'general',
          replyTo: 'msg-1'
        },
        {
          id: 'msg-7',
          type: 'motivation',
          from: 'Cliente Demo',
          fromId: 'client-demo',
          fromType: 'client',
          to: 'Tensai',
          toId: 'trainer-1',
          toType: 'trainer',
          subject: 'Reflexión personal - 3 meses de transformación',
          message: 'Hola Tensai,\n\nTu mensaje sobre mi transformación me llegó directo al corazón. Me hizo reflexionar sobre este increíble viaje que hemos recorrido juntos.\n\n🌟 **Antes vs Ahora:**\n\nHace 3 meses era una persona que ponía excusas constantemente:\n• "No tengo tiempo"\n• "El lunes empiezo"\n• "Es muy difícil para mí"\n\nHoy soy alguien que:\n✅ Se levanta a las 6 AM para entrenar\n✅ Planifica sus comidas con anticipación\n✅ Ve los obstáculos como desafíos emocionantes\n✅ Ha encontrado una versión más disciplinada de sí mismo\n\n💭 **Lo que más valoro:**\nNo son solo los kilos perdidos o los récords personales. Es la confianza que he ganado, la disciplina que he desarrollado, y sobre todo, la relación tan profesional y humana que hemos construido.\n\nTus mensajes de motivación llegan en momentos perfectos. Cuando tengo días difíciles, releo tus feedback y encuentro la fuerza para seguir.\n\n🚀 **Mirando hacia adelante:**\nEstoy emocionado por lo que viene. Si en 3 meses he logrado esto, ¡imagínate en 6 o 12 meses!\n\nGracias por creer en mí antes de que yo mismo lo hiciera. Eres más que un entrenador, eres un mentor. 🙏',
          rating: 5,
          date: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          read: true,
          attachments: [],
          category: 'motivation',
          replyTo: 'msg-2'
        }
      ]
      
      storage.set(STORAGE_KEYS.FEEDBACK_MESSAGES, feedbackMessages)
    }

    // Inicializar perfil de usuario con datos ricos
    if (forceReset || !storage.get(STORAGE_KEYS.USER_PROFILE)) {
      const userProfile = {
        name: 'Juan Pérez',
        email: 'cliente@demo.com',
        phone: '+54 9 11 1234-5678',
        location: 'Buenos Aires, Argentina',
        birthDate: '1990-05-20',
        height: 175,
        startWeight: 78.5,
        currentWeight: 75.2,
        goalWeight: 72,
        fitnessLevel: 'intermediate',
        goals: ['Perder grasa corporal', 'Ganar masa muscular', 'Mejorar fuerza', 'Desarrollar disciplina'],
        bio: 'Apasionado por el fitness y la vida saludable. Busco constantemente superarme y alcanzar mis objetivos. Me encanta el desafío de los entrenamientos intensos y disfruto viendo mi progreso día a día.',
        joinDate: '2024-01-15',
        avatar: null,
        trainer: 'Tensai',
        currentPlan: 'Premium',
        medicalConditions: [],
        allergies: [],
        supplementation: ['Proteína Whey', 'Creatina', 'Multivitamínico'],
        experienceYears: 2,
        preferredWorkoutTime: 'Mañana',
        workoutLocation: 'Gimnasio'
      }
      
      storage.set(STORAGE_KEYS.USER_PROFILE, userProfile)
    }

    // Inicializar clientes para el entrenador
    if (forceReset || !storage.get(STORAGE_KEYS.TRAINER_CLIENTS)) {
      const trainerClients = [
        {
          id: 'client-juan',
          name: 'Juan Pérez',
          email: 'juan@email.com',
          phone: '+54 9 11 1234-5678',
          avatar: 'https://ui-avatars.com/api/?name=Juan+Perez&background=f59e0b&color=111827',
          joinDate: '2024-01-15',
          birthDate: '1990-05-20',
          location: 'Buenos Aires, Argentina',
          currentPlan: 'Premium',
          status: 'active',
          lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000),
          currentWeight: 75.2,
          startWeight: 78.5,
          goalWeight: 72,
          height: 175,
          weeklyGoal: 5,
          completedWorkouts: 4,
          adherence: 85,
          totalSessions: 38,
          nextSession: new Date(Date.now() + 24 * 60 * 60 * 1000),
          concerns: ['Dolor leve en rodilla derecha post-sentadillas'],
          achievements: ['7 días consecutivos', 'Récord personal en press de banca', 'Meta de peso semanal'],
          goals: ['Perder grasa corporal', 'Ganar masa muscular', 'Mejorar fuerza'],
          notes: 'Cliente muy dedicado y disciplinado. Excelente progresión en todos los levantamientos principales. Necesita supervisión en sentadillas por molestia en rodilla. Muy buena adherencia nutricional.',
          fitnessLevel: 'intermediate',
          medicalHistory: 'Ninguna condición médica relevante',
          supplementation: ['Proteína Whey', 'Creatina', 'Multivitamínico']
        },
        {
          id: 'client-maria',
          name: 'María García',
          email: 'maria@email.com',
          phone: '+54 9 11 9876-5432',
          avatar: 'https://ui-avatars.com/api/?name=Maria+Garcia&background=f59e0b&color=111827',
          joinDate: '2024-02-01',
          birthDate: '1985-08-15',
          location: 'Buenos Aires, Argentina',
          currentPlan: 'Standard',
          status: 'active',
          lastActivity: new Date(Date.now() - 6 * 60 * 60 * 1000),
          currentWeight: 68.2,
          startWeight: 72.0,
          goalWeight: 65,
          height: 162,
          weeklyGoal: 4,
          completedWorkouts: 4,
          adherence: 95,
          totalSessions: 28,
          nextSession: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          concerns: [],
          achievements: ['Mejor técnica en sentadillas', 'Meta semanal alcanzada', 'Consistencia mensual'],
          goals: ['Tonificar', 'Perder grasa', 'Mejorar postura', 'Aumentar fuerza'],
          notes: 'Excelente técnica en todos los ejercicios. Muy consistente con la dieta y entrenamientos. Gran progreso en fuerza relativa. Motivación alta y actitud muy positiva.',
          fitnessLevel: 'beginner',
          medicalHistory: 'Historial de dolor lumbar (resuelto)',
          supplementation: ['Multivitamínico', 'Omega-3']
        },
        {
          id: 'client-carlos',
          name: 'Carlos Rodríguez',
          email: 'carlos@email.com',
          phone: '+54 9 11 5555-4444',
          avatar: 'https://ui-avatars.com/api/?name=Carlos+Rodriguez&background=f59e0b&color=111827',
          joinDate: '2024-03-01',
          birthDate: '1992-12-03',
          location: 'Buenos Aires, Argentina',
          currentPlan: 'Premium',
          status: 'inactive',
          lastActivity: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          currentWeight: 82.1,
          startWeight: 85.0,
          goalWeight: 78,
          height: 180,
          weeklyGoal: 4,
          completedWorkouts: 1,
          adherence: 35,
          totalSessions: 12,
          nextSession: new Date(Date.now() + 24 * 60 * 60 * 1000),
          concerns: ['Falta de motivación', 'Horarios laborales demandantes', 'Dificultad para mantener constancia'],
          achievements: [],
          goals: ['Perder peso', 'Ganar confianza', 'Establecer rutina', 'Reducir estrés'],
          notes: 'Cliente con potencial pero luchando con consistencia debido a trabajo demandante. Necesita motivación extra y rutina más flexible. Considerar entrenamientos más cortos pero frecuentes.',
          fitnessLevel: 'beginner',
          medicalHistory: 'Estrés laboral alto',
          supplementation: ['Ninguna actualmente']
        },
        {
          id: 'client-ana',
          name: 'Ana Martínez',
          email: 'ana@email.com',
          phone: '+54 9 11 7777-8888',
          avatar: 'https://ui-avatars.com/api/?name=Ana+Martinez&background=f59e0b&color=111827',
          joinDate: '2024-01-20',
          birthDate: '1988-03-10',
          location: 'Buenos Aires, Argentina',
          currentPlan: 'VIP',
          status: 'active',
          lastActivity: new Date(Date.now() - 1 * 60 * 60 * 1000),
          currentWeight: 58.5,
          startWeight: 62.0,
          goalWeight: 55,
          height: 165,
          weeklyGoal: 6,
          completedWorkouts: 5,
          adherence: 92,
          totalSessions: 42,
          nextSession: new Date(Date.now() + 6 * 60 * 60 * 1000),
          concerns: [],
          achievements: ['14 días consecutivos', 'Récord en sentadillas', 'Meta mensual', 'Mejor técnica', 'Fuerza +25%'],
          goals: ['Definición muscular', 'Competir en bikini', 'Aumentar fuerza', 'Mejorar postura'],
          notes: 'Cliente excepcional con dedicación absoluta. Progreso constante en todos los aspectos. Preparándose para competencia de bikini fitness. Excelente disciplina nutricional y técnica impecable.',
          fitnessLevel: 'advanced',
          medicalHistory: 'Perfecta salud',
          supplementation: ['Proteína Whey', 'BCAA', 'Glutamina', 'Multivitamínico', 'Omega-3']
        },
        {
          id: 'client-diego',
          name: 'Diego Fernández',
          email: 'diego@email.com',
          phone: '+54 9 11 3333-2222',
          avatar: 'https://ui-avatars.com/api/?name=Diego+Fernandez&background=f59e0b&color=111827',
          joinDate: '2024-02-15',
          birthDate: '1995-07-22',
          location: 'Buenos Aires, Argentina',
          currentPlan: 'Premium',
          status: 'active',
          lastActivity: new Date(Date.now() - 4 * 60 * 60 * 1000),
          currentWeight: 88.2,
          startWeight: 85.0,
          goalWeight: 92,
          height: 182,
          weeklyGoal: 5,
          completedWorkouts: 5,
          adherence: 88,
          totalSessions: 35,
          nextSession: new Date(Date.now() + 18 * 60 * 60 * 1000),
          concerns: [],
          achievements: ['Ganancia de masa', 'Récord en peso muerto', 'Meta calórica', 'Consistencia'],
          goals: ['Ganar masa muscular', 'Aumentar fuerza', 'Mejorar composición corporal'],
          notes: 'Enfocado en fase de volumen. Excelente respuesta al entrenamiento de fuerza. Necesita seguir trabajando en la técnica de press de banca. Muy motivado y comprometido.',
          fitnessLevel: 'intermediate',
          medicalHistory: 'Ninguna',
          supplementation: ['Proteína Whey', 'Creatina', 'Mass Gainer']
        },
        {
          id: 'client-lucia',
          name: 'Lucía Torres',
          email: 'lucia@email.com',
          phone: '+54 9 11 6666-5555',
          avatar: 'https://ui-avatars.com/api/?name=Lucia+Torres&background=f59e0b&color=111827',
          joinDate: '2024-03-10',
          birthDate: '1993-11-05',
          location: 'Buenos Aires, Argentina',
          currentPlan: 'Standard',
          status: 'active',
          lastActivity: new Date(Date.now() - 12 * 60 * 60 * 1000),
          currentWeight: 64.8,
          startWeight: 68.0,
          goalWeight: 62,
          height: 168,
          weeklyGoal: 3,
          completedWorkouts: 3,
          adherence: 78,
          totalSessions: 18,
          nextSession: new Date(Date.now() + 36 * 60 * 60 * 1000),
          concerns: ['Dificultad con ejercicios de equilibrio'],
          achievements: ['Primera semana completa', 'Mejora en flexibilidad'],
          goals: ['Perder peso', 'Tonificar', 'Mejorar condición física', 'Reducir estrés'],
          notes: 'Cliente nueva con buena actitud. Necesita trabajo en estabilidad y core. Progreso lento pero constante. Muy responsable con las sesiones programadas.',
          fitnessLevel: 'beginner',
          medicalHistory: 'Ninguna',
          supplementation: ['Multivitamínico']
        },
        {
          id: 'client-roberto',
          name: 'Roberto Silva',
          email: 'roberto@email.com',
          phone: '+54 9 11 4444-3333',
          avatar: 'https://ui-avatars.com/api/?name=Roberto+Silva&background=f59e0b&color=111827',
          joinDate: '2024-01-08',
          birthDate: '1987-09-18',
          location: 'Buenos Aires, Argentina',
          currentPlan: 'VIP',
          status: 'active',
          lastActivity: new Date(Date.now() - 8 * 60 * 60 * 1000),
          currentWeight: 79.5,
          startWeight: 83.0,
          goalWeight: 75,
          height: 178,
          weeklyGoal: 6,
          completedWorkouts: 6,
          adherence: 98,
          totalSessions: 48,
          nextSession: new Date(Date.now() + 12 * 60 * 60 * 1000),
          concerns: [],
          achievements: ['21 días consecutivos', 'Récord personal múltiple', 'Meta trimestral', 'Mejor adherencia', 'Transformación notable'],
          goals: ['Mantener peso actual', 'Definición extrema', 'Competir en físico clásico', 'Ser ejemplo'],
          notes: 'Cliente estrella con dedicación excepcional. Resultados sobresalientes en tiempo récord. Excelente técnica y disciplina. Candidato perfecto para testimonial y referencia.',
          fitnessLevel: 'advanced',
          medicalHistory: 'Excelente salud',
          supplementation: ['Proteína Whey', 'Creatina', 'BCAA', 'Pre-entreno', 'Multivitamínico', 'ZMA']
        },
        {
          id: 'client-sofia',
          name: 'Sofía Ramos',
          email: 'sofia@email.com',
          phone: '+54 9 11 8888-7777',
          avatar: 'https://ui-avatars.com/api/?name=Sofia+Ramos&background=f59e0b&color=111827',
          joinDate: '2024-02-28',
          birthDate: '1991-01-25',
          location: 'Buenos Aires, Argentina',
          currentPlan: 'Premium',
          status: 'active',
          lastActivity: new Date(Date.now() - 24 * 60 * 60 * 1000),
          currentWeight: 55.2,
          startWeight: 52.0,
          goalWeight: 58,
          height: 160,
          weeklyGoal: 4,
          completedWorkouts: 3,
          adherence: 72,
          totalSessions: 22,
          nextSession: new Date(Date.now() + 48 * 60 * 60 * 1000),
          concerns: ['Dificultad para ganar peso', 'Falta de apetito'],
          achievements: ['Ganancia inicial de peso', 'Mejor fuerza en brazos'],
          goals: ['Ganar peso saludable', 'Aumentar masa muscular', 'Mejorar apetito', 'Ganar confianza'],
          notes: 'Cliente con metabolismo muy acelerado. Enfoque en hipercalórico y ejercicios compuestos. Necesita apoyo nutricional constante. Progreso lento pero seguro.',
          fitnessLevel: 'beginner',
          medicalHistory: 'Metabolismo acelerado',
          supplementation: ['Mass Gainer', 'Multivitamínico', 'Enzimas digestivas']
        }
      ]
      
      storage.set(STORAGE_KEYS.TRAINER_CLIENTS, trainerClients)
    }
  } catch (error) {
    console.error('Error initializing default data:', error)
  }
} 