import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Zap, 
  Target, 
  Calendar, 
  Dumbbell, 
  Plus, 
  Trash2, 
  Copy, 
  Save,
  Play,
  Users,
  Clock,
  TrendingUp,
  CheckCircle,
  Edit,
  X,
  AlertCircle
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { 
  MUSCLE_GROUPS, 
  EXERCISES_BY_MUSCLE, 
  TRAINING_FREQUENCIES, 
  EXPERIENCE_LEVELS, 
  TRAINING_GOALS 
} from '../utils/constants'
import { storage, STORAGE_KEYS, achievementsService } from '../utils/storage'

export default function RoutineBuilderPage() {
  const { userType } = useAuth()
  const navigate = useNavigate()
  
  const [step, setStep] = useState(1)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showSuccess, setShowSuccess] = useState('')
  const [showError, setShowError] = useState('')
  const [showSavedRoutines, setShowSavedRoutines] = useState(false)
  const [editingRoutine, setEditingRoutine] = useState(null)
  
  const [routineData, setRoutineData] = useState({
    name: '',
    goal: '',
    experience: '',
    frequency: 3,
    duration: 60,
    priorityMuscles: [],
    equipment: [],
    daysPerWeek: 3,
    generatedRoutine: null
  })

  const [generatedWorkouts, setGeneratedWorkouts] = useState([])
  const [savedRoutines, setSavedRoutines] = useState([])

  // Cargar rutinas guardadas al montar
  useEffect(() => {
    loadSavedRoutines()
  }, [])

  const loadSavedRoutines = () => {
    const routines = storage.get(STORAGE_KEYS.SAVED_ROUTINES, [])
    setSavedRoutines(routines)
  }

  const updateRoutineData = (field, value) => {
    setRoutineData(prev => ({ ...prev, [field]: value }))
    
    // Validar mientras el usuario escribe
    if (field === 'name' && value.length > 50) {
      setShowError('El nombre no puede tener más de 50 caracteres')
      setTimeout(() => setShowError(''), 3000)
    }
  }

  const handleMuscleToggle = (muscle) => {
    setRoutineData(prev => ({
      ...prev,
      priorityMuscles: prev.priorityMuscles.includes(muscle)
        ? prev.priorityMuscles.filter(m => m !== muscle)
        : [...prev.priorityMuscles, muscle]
    }))
  }

  const validateStep = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        if (!routineData.name.trim()) {
          setShowError('El nombre de la rutina es obligatorio')
          return false
        }
        if (!routineData.goal) {
          setShowError('Debes seleccionar un objetivo')
          return false
        }
        if (!routineData.experience) {
          setShowError('Debes indicar tu nivel de experiencia')
          return false
        }
        break
      case 2:
        if (routineData.frequency < 2 || routineData.frequency > 7) {
          setShowError('La frecuencia debe estar entre 2 y 7 días')
          return false
        }
        if (routineData.duration < 15 || routineData.duration > 180) {
          setShowError('La duración debe estar entre 15 y 180 minutos')
          return false
        }
        break
      case 3:
        if (routineData.priorityMuscles.length > 4) {
          setShowError('No puedes priorizar más de 4 grupos musculares')
          return false
        }
        break
    }
    return true
  }

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(step + 1)
      setShowError('')
    } else {
      setTimeout(() => setShowError(''), 3000)
    }
  }

  const prevStep = () => {
    setStep(step - 1)
    setShowError('')
  }

  const generateRoutine = async () => {
    if (!validateStep(3)) {
      setTimeout(() => setShowError(''), 3000)
      return
    }

    setIsGenerating(true)
    
    try {
      // Simulación de generación con IA más realista
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      const daysOfWeek = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
      const workouts = []

      // SPLITS CIENTÍFICOS BASADOS EN SCHOENFELD (frecuencia alta optimizada)
      const schoenfeldSplits = {
        2: {
          pattern: 'Upper/Lower',
          splits: [
            { muscles: ['Pecho', 'Espalda', 'Hombros', 'Brazos'], type: 'Tren Superior', compound: ['Press de banca', 'Remo con barra'] },
            { muscles: ['Cuádriceps', 'Femorales', 'Glúteos', 'Gemelos'], type: 'Tren Inferior', compound: ['Sentadilla', 'Peso muerto'] }
          ]
        },
        3: {
          pattern: 'Push/Pull/Legs',
          splits: [
            { muscles: ['Pecho', 'Hombros', 'Tríceps'], type: 'Push (Empuje)', compound: ['Press de banca', 'Press militar'] },
            { muscles: ['Espalda', 'Bíceps', 'Trapecios'], type: 'Pull (Tirón)', compound: ['Dominadas', 'Remo con barra'] },
            { muscles: ['Cuádriceps', 'Femorales', 'Glúteos', 'Gemelos'], type: 'Legs (Piernas)', compound: ['Sentadilla', 'Peso muerto'] }
          ]
        },
        4: {
          pattern: 'Upper/Lower x2',
          splits: [
            { muscles: ['Pecho', 'Hombros', 'Tríceps'], type: 'Upper 1 (Push)', compound: ['Press de banca', 'Press militar'] },
            { muscles: ['Cuádriceps', 'Femorales', 'Glúteos'], type: 'Lower 1', compound: ['Sentadilla', 'Peso muerto rumano'] },
            { muscles: ['Espalda', 'Bíceps', 'Trapecios'], type: 'Upper 2 (Pull)', compound: ['Dominadas', 'Remo con barra'] },
            { muscles: ['Cuádriceps', 'Femorales', 'Glúteos'], type: 'Lower 2', compound: ['Peso muerto', 'Sentadilla búlgara'] }
          ]
        },
        5: {
          pattern: 'Push/Pull/Legs/Upper/Lower',
          splits: [
            { muscles: ['Pecho', 'Hombros', 'Tríceps'], type: 'Push', compound: ['Press de banca', 'Press militar'] },
            { muscles: ['Espalda', 'Bíceps'], type: 'Pull', compound: ['Dominadas', 'Remo con barra'] },
            { muscles: ['Cuádriceps', 'Femorales', 'Glúteos'], type: 'Legs', compound: ['Sentadilla', 'Peso muerto'] },
            { muscles: ['Pecho', 'Espalda', 'Hombros'], type: 'Upper Body', compound: ['Press inclinado', 'Jalón al pecho'] },
            { muscles: ['Cuádriceps', 'Femorales', 'Glúteos'], type: 'Lower Body', compound: ['Prensa de piernas', 'Curl femoral'] }
          ]
        },
        6: {
          pattern: 'PPL x2 (Schoenfeld Optimal)',
          splits: [
            { muscles: ['Pecho', 'Hombros', 'Tríceps'], type: 'Push A', compound: ['Press de banca', 'Press militar'] },
            { muscles: ['Espalda', 'Bíceps'], type: 'Pull A', compound: ['Dominadas', 'Remo con barra'] },
            { muscles: ['Cuádriceps', 'Femorales', 'Glúteos'], type: 'Legs A', compound: ['Sentadilla', 'Peso muerto rumano'] },
            { muscles: ['Pecho', 'Hombros', 'Tríceps'], type: 'Push B', compound: ['Press inclinado', 'Elevaciones laterales'] },
            { muscles: ['Espalda', 'Bíceps'], type: 'Pull B', compound: ['Remo con mancuerna', 'Jalón al pecho'] },
            { muscles: ['Cuádriceps', 'Femorales', 'Glúteos'], type: 'Legs B', compound: ['Peso muerto', 'Sentadilla búlgara'] }
          ]
        }
      }

      const selectedSplitData = schoenfeldSplits[routineData.frequency] || schoenfeldSplits[3]

      // VOLUMEN SEMANAL BASADO EN SCHOENFELD (10-20 series por grupo muscular)
      const weeklyVolumeTargets = {
        'beginner': { major: 10, minor: 8 }, // Grupos grandes vs pequeños
        'intermediate': { major: 15, minor: 12 },
        'advanced': { major: 20, minor: 16 }
      }

      const volumeTargets = weeklyVolumeTargets[routineData.experience] || weeklyVolumeTargets['intermediate']

      for (let i = 0; i < routineData.frequency; i++) {
        // Distribuir días de manera óptima
        const dayGaps = Math.floor(7 / routineData.frequency)
        const dayIndex = (i * dayGaps) % 7
        const day = daysOfWeek[dayIndex]
        
        const currentSplit = selectedSplitData.splits[i % selectedSplitData.splits.length]
        let musclesForDay = [...currentSplit.muscles]
        const workoutType = currentSplit.type
        const compoundExercises = currentSplit.compound || []

        // Aplicar prioridad de músculos (más volumen)
        if (routineData.priorityMuscles.length > 0) {
          // Agregar 20% más volumen a músculos prioritarios
          musclesForDay = musclesForDay.filter(muscle => 
            routineData.priorityMuscles.includes(muscle) || 
            ['Pecho', 'Espalda', 'Cuádriceps', 'Femorales'].includes(muscle)
          )
        }

        const exercises = []

        // CONSTRUCCIÓN DE EJERCICIOS BASADA EN EVIDENCIA CIENTÍFICA
        musclesForDay.forEach((muscle, muscleIndex) => {
          const availableExercises = EXERCISES_BY_MUSCLE[muscle] || []
          const isMainMuscle = muscleIndex < 2 // Los primeros 2 músculos son principales
          
          // VOLUMEN POR MÚSCULO SEGÚN SCHOENFELD
          const setsPerSession = calculateOptimalSets(muscle, routineData.frequency, routineData.experience, routineData.priorityMuscles.includes(muscle))
          
          // SELECCIÓN INTELIGENTE DE EJERCICIOS (Compuestos primero)
          const exerciseSelection = selectScientificExercises(muscle, availableExercises, compoundExercises, setsPerSession, isMainMuscle)
          
          exerciseSelection.forEach((exerciseData, exerciseIndex) => {
            const isCompound = exerciseData.type === 'compound'
            const priority = exerciseIndex === 0 ? 'primary' : exerciseIndex === 1 ? 'secondary' : 'accessory'
            
            exercises.push({
              id: `${muscle}-${exerciseData.name}-${Math.random()}`,
              name: exerciseData.name,
              muscle,
              type: exerciseData.type,
              sets: exerciseData.sets,
              reps: getSchoenfeldReps(routineData.goal, isCompound, priority),
              weight: getScientificStartingWeight(exerciseData.name, routineData.experience, isCompound),
              rest: getEvidenceBasedRest(isCompound, routineData.goal, priority),
              notes: getSchoenfeldNotes(exerciseData.name, muscle, isCompound, priority),
              tempo: getOptimalTempo(routineData.goal, isCompound),
              rpe: getTargetRPE(routineData.experience, priority),
              priority,
              muscleActivation: getMuscleActivation(exerciseData.name, muscle),
              weeklyFrequency: Math.ceil(routineData.frequency / selectedSplitData.splits.length)
            })
          })
        })

        // CALENTAMIENTO ESPECÍFICO CIENTÍFICO
        const warmup = {
          id: `warmup-${i}`,
          name: 'Calentamiento Específico',
          muscle: 'Preparación',
          type: 'warmup',
          sets: 1,
          reps: '8-12 min',
          weight: 'Progresivo',
          rest: '30-60 seg',
          notes: `Activación de ${musclesForDay.join(', ')}. Movilidad articular específica.`,
          tempo: 'Controlado y progresivo',
          rpe: '3-4/10'
        }

        exercises.unshift(warmup)

        // ENFRIAMIENTO Y RECUPERACIÓN
        const cooldown = {
          id: `cooldown-${i}`,
          name: 'Recuperación Activa',
          muscle: 'Regeneración',
          type: 'cooldown',
          sets: 1,
          reps: '10-15 min',
          weight: 'N/A',
          rest: 'N/A',
          notes: `Estiramiento estático de ${musclesForDay.join(', ')}. Respiración profunda.`,
          tempo: 'Lento y sostenido',
          rpe: '2-3/10'
        }

        exercises.push(cooldown)

        // CÁLCULOS AVANZADOS
        const workingExercises = exercises.filter(e => e.type !== 'warmup' && e.type !== 'cooldown')
        const totalWorkingSets = workingExercises.reduce((acc, e) => acc + e.sets, 0)
        const compoundSets = workingExercises.filter(e => e.type === 'compound').reduce((acc, e) => acc + e.sets, 0)
        const volumeLoad = calculateVolumeLoad(workingExercises)

        workouts.push({
          id: i + 1,
          day,
          dayIndex,
          muscles: musclesForDay,
          workoutType,
          exercises,
          estimatedDuration: calculateScientificDuration(exercises),
          totalSets: totalWorkingSets,
          compoundSets,
          isolationSets: totalWorkingSets - compoundSets,
          volumeLoad,
          difficulty: getScientificDifficulty(routineData.experience, totalWorkingSets, compoundSets),
          caloriesBurned: estimateScientificCalories(exercises, routineData.experience, musclesForDay.length),
          recoveryTime: getRecoveryTime(musclesForDay, routineData.experience),
          scienceNotes: `Basado en frecuencia ${Math.ceil(routineData.frequency / selectedSplitData.splits.length)}x por semana para cada grupo muscular. Volumen semanal objetivo: ${volumeTargets.major} series para grupos principales.`
        })
      }

      setGeneratedWorkouts(workouts)
      setIsGenerating(false)
      setStep(4)
      
      setShowSuccess(`¡Rutina científica generada! Patrón: ${selectedSplitData.pattern}`)
      setTimeout(() => setShowSuccess(''), 3000)
      
    } catch (error) {
      setIsGenerating(false)
      setShowError('Error al generar la rutina. Inténtalo de nuevo.')
      setTimeout(() => setShowError(''), 3000)
    }
  }

  // Funciones auxiliares optimizadas (mantengo las existentes)
  const getSetsForExercise = (experience, goal, type, volumeMultiplier) => {
    let baseSets = 3
    
    if (type === 'compound') {
      baseSets = experience === 'beginner' ? 3 : experience === 'intermediate' ? 4 : 5
    } else {
      baseSets = experience === 'beginner' ? 2 : experience === 'intermediate' ? 3 : 4
    }

    if (goal === 'strength') baseSets += 1
    if (goal === 'endurance') baseSets -= 1

    return Math.max(2, Math.round(baseSets * volumeMultiplier))
  }

  const getRepsForExercise = (goal, type, exerciseIndex) => {
    const repRanges = {
      'strength': type === 'compound' ? '3-5' : '5-6',
      'muscle_gain': type === 'compound' ? '6-8' : '8-12',
      'endurance': type === 'compound' ? '12-15' : '15-20',
      'fat_loss': type === 'compound' ? '8-12' : '12-15'
    }
    
    return repRanges[goal] || '8-12'
  }

  const getRestForExercise = (goal, type) => {
    const restTimes = {
      'strength': type === 'compound' ? '3-5 min' : '2-3 min',
      'muscle_gain': type === 'compound' ? '2-3 min' : '90 seg',
      'endurance': type === 'compound' ? '60-90 seg' : '30-60 seg',
      'fat_loss': type === 'compound' ? '90 seg' : '45-60 seg'
    }
    
    return restTimes[goal] || '2-3 min'
  }

  const getStartingWeight = (exercise, experience) => {
    const weightGuides = {
      'beginner': { compound: '50-60%', isolation: '40-50%' },
      'intermediate': { compound: '60-70%', isolation: '50-60%' },
      'advanced': { compound: '70-80%', isolation: '60-70%' }
    }
    
    const isCompound = ['Sentadillas', 'Press de banca', 'Peso muerto', 'Press militar'].some(comp => 
      exercise.toLowerCase().includes(comp.toLowerCase())
    )
    
    return isCompound ? 
      `${weightGuides[experience]?.compound || '60-70%'} 1RM` : 
      `${weightGuides[experience]?.isolation || '50-60%'} 1RM`
  }

  const getTempo = (goal) => {
    switch (goal) {
      case 'strength': return '1-1-X-1'
      case 'muscle_gain': return '2-1-X-1'
      case 'endurance': return '1-0-1-0'
      default: return '2-1-1-1'
    }
  }

  const getRPE = (experience, exerciseIndex) => {
    const baseRPE = experience === 'beginner' ? 6 : experience === 'intermediate' ? 7 : 8
    return exerciseIndex === 0 ? `${baseRPE + 1}-${baseRPE + 2}/10` : `${baseRPE}-${baseRPE + 1}/10`
  }

  const calculateDuration = (exercises) => {
    const workSets = exercises.filter(e => e.type !== 'warmup' && e.type !== 'cooldown')
    const totalSets = workSets.reduce((acc, e) => acc + e.sets, 0)
    const avgRestTime = 2.5 // minutos promedio
    const avgSetTime = 1 // minuto promedio por set
    
    return Math.round((totalSets * avgSetTime) + (totalSets * avgRestTime) + 20) // +20 min calentamiento/enfriamiento
  }

  const getDifficultyLevel = (experience, muscleCount) => {
    const baseLevel = { beginner: 1, intermediate: 2, advanced: 3 }[experience] || 2
    return Math.min(5, baseLevel + (muscleCount > 2 ? 1 : 0))
  }

  const estimateCalories = (exercises, experience) => {
    const workSets = exercises.filter(e => e.type !== 'warmup' && e.type !== 'cooldown')
    const multiplier = { beginner: 8, intermediate: 10, advanced: 12 }[experience] || 10
    return workSets.length * multiplier
  }

  const getAdvancedNotes = (exercise, goal, type) => {
    const notes = {
      'strength': 'Enfócate en la técnica perfecta y progresión gradual',
      'muscle_gain': 'Controla la fase excéntrica, busca la conexión mente-músculo',
      'endurance': 'Mantén un ritmo constante, minimiza descansos',
      'fat_loss': 'Intensidad alta, superseries cuando sea posible'
    }

    const exerciseSpecific = {
      'Sentadillas': 'Mantén el core activado, rodillas alineadas con pies',
      'Press de banca': 'Retrae escápulas, trayectoria recta',
      'Peso muerto': 'Inicia el movimiento con caderas, mantén barra pegada',
      'Dominadas': 'Completo rango de movimiento, controla la bajada'
    }

    return exerciseSpecific[exercise] || notes[goal] || 'Mantén la técnica correcta'
  }

  // FUNCIONES CIENTÍFICAS BASADAS EN SCHOENFELD
  
  const calculateOptimalSets = (muscle, frequency, experience, isPriority) => {
    // Volumen semanal objetivo según Schoenfeld (10-20 series por grupo muscular)
    const weeklyTargets = {
      'beginner': { major: 10, minor: 8 },
      'intermediate': { major: 15, minor: 12 },
      'advanced': { major: 20, minor: 16 }
    }
    
    const targets = weeklyTargets[experience] || weeklyTargets['intermediate']
    const isMajorMuscle = ['Pecho', 'Espalda', 'Cuádriceps', 'Femorales', 'Hombros'].includes(muscle)
    const weeklyTarget = isMajorMuscle ? targets.major : targets.minor
    
    // Distribuir volumen según frecuencia de entrenamiento
    let sessionsPerWeek = 1
    if (frequency >= 6) sessionsPerWeek = 2
    else if (frequency >= 4) sessionsPerWeek = 1.5
    
    let setsPerSession = Math.ceil(weeklyTarget / sessionsPerWeek)
    
    // Aumentar volumen para músculos prioritarios
    if (isPriority) setsPerSession = Math.ceil(setsPerSession * 1.2)
    
    return Math.max(2, Math.min(8, setsPerSession))
  }

  const selectScientificExercises = (muscle, availableExercises, compoundExercises, totalSets, isMainMuscle) => {
    const exercises = []
    let remainingSets = totalSets
    
    // Selección científica: Compuestos primero, luego aislamiento
    const muscleCompounds = availableExercises.filter(ex => 
      compoundExercises.some(comp => ex.toLowerCase().includes(comp.toLowerCase().split(' ')[0]))
    )
    
    const muscleIsolations = availableExercises.filter(ex => 
      !muscleCompounds.includes(ex)
    )
    
    // Ejercicio compuesto principal (60-70% del volumen)
    if (muscleCompounds.length > 0 && isMainMuscle) {
      const primarySets = Math.ceil(totalSets * 0.6)
      exercises.push({
        name: muscleCompounds[0],
        type: 'compound',
        sets: Math.max(3, primarySets)
      })
      remainingSets -= primarySets
    }
    
    // Ejercicio secundario (20-30% del volumen)
    if (remainingSets >= 2) {
      const secondaryExercise = muscleCompounds[1] || muscleIsolations[0]
      if (secondaryExercise) {
        const secondarySets = Math.ceil(remainingSets * 0.7)
        exercises.push({
          name: secondaryExercise,
          type: muscleCompounds.includes(secondaryExercise) ? 'compound' : 'isolation',
          sets: Math.max(2, secondarySets)
        })
        remainingSets -= secondarySets
      }
    }
    
    // Ejercicio accesorio si quedan series
    if (remainingSets >= 2 && muscleIsolations.length > 0) {
      exercises.push({
        name: muscleIsolations[0],
        type: 'isolation',
        sets: remainingSets
      })
    }
    
    return exercises
  }

  const getSchoenfeldReps = (goal, isCompound, priority) => {
    // Rangos basados en la investigación de Schoenfeld
    const repRanges = {
      'strength': {
        compound: { primary: '3-5', secondary: '5-6', accessory: '6-8' },
        isolation: { primary: '6-8', secondary: '8-10', accessory: '10-12' }
      },
      'muscle_gain': {
        compound: { primary: '6-8', secondary: '8-10', accessory: '10-12' },
        isolation: { primary: '8-12', secondary: '12-15', accessory: '15-20' }
      },
      'fat_loss': {
        compound: { primary: '8-12', secondary: '12-15', accessory: '15-20' },
        isolation: { primary: '12-15', secondary: '15-20', accessory: '20-25' }
      },
      'endurance': {
        compound: { primary: '12-15', secondary: '15-20', accessory: '20-25' },
        isolation: { primary: '15-20', secondary: '20-25', accessory: '25-30' }
      }
    }
    
    const exerciseType = isCompound ? 'compound' : 'isolation'
    return repRanges[goal]?.[exerciseType]?.[priority] || '8-12'
  }

  const getEvidenceBasedRest = (isCompound, goal, priority) => {
    // Descansos basados en evidencia científica
    if (isCompound && priority === 'primary') {
      return goal === 'strength' ? '3-5 min' : '2-4 min'
    } else if (isCompound && priority === 'secondary') {
      return '2-3 min'
    } else {
      return goal === 'strength' ? '2-3 min' : '60-90 seg'
    }
  }

  const getSchoenfeldNotes = (exerciseName, muscle, isCompound, priority) => {
    const notes = []
    
    if (isCompound && priority === 'primary') {
      notes.push('Ejercicio principal - Técnica perfecta')
      notes.push('Progresión semanal en peso/reps')
    } else if (priority === 'secondary') {
      notes.push('Conexión mente-músculo')
      notes.push('Control excéntrico 2-3 seg')
    } else {
      notes.push('Aislamiento - Contracción completa')
      notes.push('Tempo controlado')
    }
    
    return notes.join('. ')
  }

  const getOptimalTempo = (goal, isCompound) => {
    if (goal === 'strength') {
      return isCompound ? '2/1/X/1' : '2/1/1/1'
    } else if (goal === 'muscle_gain') {
      return isCompound ? '3/1/X/1' : '3/1/2/1'
    } else {
      return isCompound ? '2/0/X/0' : '2/1/1/1'
    }
  }

  const getTargetRPE = (experience, priority) => {
    const rpeTargets = {
      'beginner': { primary: '7-8', secondary: '6-7', accessory: '6-7' },
      'intermediate': { primary: '8-9', secondary: '7-8', accessory: '7-8' },
      'advanced': { primary: '8-9.5', secondary: '8-9', accessory: '7-9' }
    }
    
    return rpeTargets[experience]?.[priority] || '7-8'
  }

  const getMuscleActivation = (exerciseName, targetMuscle) => {
    const activationMap = {
      'Press de banca': { 'Pecho': 85, 'Tríceps': 60, 'Hombros': 45 },
      'Sentadilla': { 'Cuádriceps': 90, 'Glúteos': 70, 'Femorales': 45 },
      'Peso muerto': { 'Femorales': 85, 'Glúteos': 80, 'Espalda': 70 },
      'Dominadas': { 'Espalda': 90, 'Bíceps': 65, 'Trapecios': 55 }
    }
    
    for (const [exercise, muscles] of Object.entries(activationMap)) {
      if (exerciseName.toLowerCase().includes(exercise.toLowerCase().split(' ')[0])) {
        return muscles[targetMuscle] || 70
      }
    }
    
    return 75
  }

  const calculateVolumeLoad = (exercises) => {
    return exercises.reduce((total, exercise) => {
      const avgReps = exercise.reps.includes('-') 
        ? (parseInt(exercise.reps.split('-')[0]) + parseInt(exercise.reps.split('-')[1])) / 2
        : parseInt(exercise.reps) || 10
      return total + (exercise.sets * avgReps)
    }, 0)
  }

  const calculateScientificDuration = (exercises) => {
    let totalMinutes = 0
    
    exercises.forEach(exercise => {
      if (exercise.type === 'warmup') {
        totalMinutes += 10
      } else if (exercise.type === 'cooldown') {
        totalMinutes += 15
      } else {
        const restMinutes = parseFloat(exercise.rest?.split(' ')[0]) || 2
        const setTime = 1.5
        totalMinutes += (exercise.sets * setTime) + ((exercise.sets - 1) * restMinutes)
      }
    })
    
    return Math.round(totalMinutes)
  }

  const getScientificDifficulty = (experience, totalSets, compoundSets) => {
    const difficultyScore = (totalSets * 0.5) + (compoundSets * 1.5)
    
    if (experience === 'beginner') {
      return difficultyScore > 20 ? 'Alto' : difficultyScore > 12 ? 'Medio' : 'Bajo'
    } else if (experience === 'intermediate') {
      return difficultyScore > 25 ? 'Alto' : difficultyScore > 16 ? 'Medio' : 'Bajo'
    } else {
      return difficultyScore > 30 ? 'Alto' : difficultyScore > 20 ? 'Medio' : 'Bajo'
    }
  }

  const estimateScientificCalories = (exercises, experience, muscleCount) => {
    const baseRate = { 'beginner': 6, 'intermediate': 8, 'advanced': 10 }[experience] || 8
    const workingExercises = exercises.filter(e => e.type !== 'warmup' && e.type !== 'cooldown')
    const compoundSets = workingExercises.filter(e => e.type === 'compound').reduce((acc, e) => acc + e.sets, 0)
    const isolationSets = workingExercises.filter(e => e.type === 'isolation').reduce((acc, e) => acc + e.sets, 0)
    
    return Math.round((compoundSets * baseRate * 1.5) + (isolationSets * baseRate) + (muscleCount * 20))
  }

  const getRecoveryTime = (musclesWorked, experience) => {
    const majorMuscles = ['Pecho', 'Espalda', 'Cuádriceps', 'Femorales', 'Hombros']
    const majorCount = musclesWorked.filter(m => majorMuscles.includes(m)).length
    const baseRecovery = { 'beginner': 48, 'intermediate': 36, 'advanced': 24 }[experience] || 36
    return baseRecovery + (majorCount * 12)
  }

  const getScientificStartingWeight = (exerciseName, experience, isCompound) => {
    const weights = {
      'beginner': { 'Press de banca': '40-50kg', 'Sentadilla': '40-60kg', 'Peso muerto': '50-70kg' },
      'intermediate': { 'Press de banca': '60-80kg', 'Sentadilla': '70-90kg', 'Peso muerto': '80-100kg' },
      'advanced': { 'Press de banca': '80-100kg', 'Sentadilla': '100-120kg', 'Peso muerto': '120-150kg' }
    }
    
    const experienceWeights = weights[experience] || weights['intermediate']
    
    for (const [exercise, weight] of Object.entries(experienceWeights)) {
      if (exerciseName.toLowerCase().includes(exercise.toLowerCase().split(' ')[0])) {
        return weight
      }
    }
    
    return isCompound ? '30-40kg' : '10-15kg'
  }

  const saveRoutine = () => {
    if (!routineData.name.trim()) {
      setShowError('El nombre de la rutina es obligatorio')
      setTimeout(() => setShowError(''), 3000)
      return
    }

    try {
      const savedRoutines = storage.get(STORAGE_KEYS.SAVED_ROUTINES, [])
      const newRoutine = {
        id: editingRoutine?.id || Date.now(),
        ...routineData,
        workouts: generatedWorkouts,
        createdAt: editingRoutine?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      let updatedRoutines
      if (editingRoutine) {
        // Editar rutina existente
        updatedRoutines = savedRoutines.map(r => r.id === editingRoutine.id ? newRoutine : r)
        setShowSuccess('Rutina actualizada exitosamente!')
      } else {
        // Nueva rutina
        updatedRoutines = [...savedRoutines, newRoutine]
        setShowSuccess('Rutina guardada exitosamente!')
        
        // Verificar logros
        const newAchievements = achievementsService.checkAndUnlockAchievements()
        if (newAchievements.length > 0) {
          setShowSuccess(`¡Rutina guardada! Nuevo logro: ${newAchievements[0].name}!`)
        }
      }
      
      storage.set(STORAGE_KEYS.SAVED_ROUTINES, updatedRoutines)
      loadSavedRoutines()
      
      setTimeout(() => setShowSuccess(''), 3000)
      
    } catch (error) {
      setShowError('Error al guardar la rutina')
      setTimeout(() => setShowError(''), 3000)
    }
  }

  const deleteRoutine = (routineId) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta rutina?')) {
      const savedRoutines = storage.get(STORAGE_KEYS.SAVED_ROUTINES, [])
      const updatedRoutines = savedRoutines.filter(r => r.id !== routineId)
      storage.set(STORAGE_KEYS.SAVED_ROUTINES, updatedRoutines)
      loadSavedRoutines()
      
      setShowSuccess('Rutina eliminada')
      setTimeout(() => setShowSuccess(''), 3000)
    }
  }

  const editRoutine = (routine) => {
    setEditingRoutine(routine)
    setRoutineData({
      name: routine.name,
      goal: routine.goal,
      experience: routine.experience,
      frequency: routine.frequency,
      duration: routine.duration,
      priorityMuscles: routine.priorityMuscles || [],
      equipment: routine.equipment || [],
      daysPerWeek: routine.daysPerWeek || routine.frequency
    })
    setGeneratedWorkouts(routine.workouts || [])
    setStep(4)
    setShowSavedRoutines(false)
  }

  const startWorkout = (routine) => {
    // Navegar a la página de entrenamientos con la rutina seleccionada
    navigate('/app/workout', { state: { selectedRoutine: routine } })
  }

  const resetForm = () => {
    setRoutineData({
      name: '',
      goal: '',
      experience: '',
      frequency: 3,
      duration: 60,
      priorityMuscles: [],
      equipment: [],
      daysPerWeek: 3,
      generatedRoutine: null
    })
    setGeneratedWorkouts([])
    setEditingRoutine(null)
    setStep(1)
    setShowError('')
    setShowSuccess('')
  }

  return (
    <div className="min-h-screen bg-dark-900 p-4 lg:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Notificaciones */}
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
        
        {showError && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg"
          >
            <div className="flex items-center space-x-2">
              <AlertCircle size={20} />
              <span>{showError}</span>
            </div>
          </motion.div>
        )}

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Zap className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {editingRoutine ? 'Editar Rutina' : 'Generador Inteligente de Rutinas'}
          </h1>
          <p className="text-dark-400">
            {editingRoutine ? 'Modifica tu rutina existente' : 'IA avanzada para crear entrenamientos personalizados'}
          </p>
        </motion.div>

        {/* Botones de acción */}
        <div className="flex flex-wrap gap-3 mb-6 justify-center">
          <button
            onClick={() => setShowSavedRoutines(!showSavedRoutines)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Copy size={16} />
            <span>Rutinas Guardadas ({savedRoutines.length})</span>
          </button>
          
          {(step > 1 || editingRoutine) && (
            <button
              onClick={resetForm}
              className="btn-ghost flex items-center space-x-2"
            >
              <Plus size={16} />
              <span>Nueva Rutina</span>
            </button>
          )}
        </div>

        {/* Lista de rutinas guardadas */}
        {showSavedRoutines && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="card p-6 mb-6"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Rutinas Guardadas</h3>
            
            {savedRoutines.length === 0 ? (
              <div className="text-center py-8">
                <Dumbbell className="mx-auto mb-4 text-dark-500" size={48} />
                <p className="text-dark-400">No tienes rutinas guardadas</p>
                <p className="text-dark-500 text-sm">Crea tu primera rutina para empezar</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedRoutines.map((routine) => (
                  <div key={routine.id} className="bg-dark-700/30 rounded-xl p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-white">{routine.name}</h4>
                        <p className="text-sm text-dark-400 capitalize">{routine.goal}</p>
                        <p className="text-xs text-dark-500">
                          {routine.frequency} días • {routine.duration} min
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => editRoutine(routine)}
                          className="btn-ghost p-2"
                          title="Editar"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => deleteRoutine(routine.id)}
                          className="btn-ghost p-2 text-red-400"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => startWorkout(routine)}
                        className="btn-primary flex-1 text-sm flex items-center justify-center space-x-1"
                      >
                        <Play size={14} />
                        <span>Entrenar</span>
                      </button>
                      <button
                        onClick={() => editRoutine(routine)}
                        className="btn-secondary flex-1 text-sm"
                      >
                        Ver/Editar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-dark-400">Paso {step} de 4</span>
            <span className="text-sm text-primary-500">{Math.round((step / 4) * 100)}%</span>
          </div>
          <div className="w-full bg-dark-700 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-primary-500 to-primary-400 h-2 rounded-full"
              initial={{ width: "25%" }}
              animate={{ width: `${(step / 4) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* Paso 1: Información básica */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="card p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Información Básica</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Nombre de la rutina *
                  </label>
                  <input
                    type="text"
                    value={routineData.name}
                    onChange={(e) => updateRoutineData('name', e.target.value)}
                    className="input-primary"
                    placeholder="Mi rutina personalizada"
                    maxLength={50}
                  />
                  <p className="text-xs text-dark-500 mt-1">
                    {routineData.name.length}/50 caracteres
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-3">
                    Objetivo principal *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TRAINING_GOALS.map((goal) => (
                      <button
                        key={goal.value}
                        onClick={() => updateRoutineData('goal', goal.value)}
                        className={`p-4 rounded-xl text-left transition-all ${
                          routineData.goal === goal.value
                            ? 'bg-primary-500/20 border border-primary-500/40 text-primary-500'
                            : 'bg-dark-700/50 border border-dark-600 text-white hover:bg-dark-700'
                        }`}
                      >
                        <Target className="mb-2" size={20} />
                        <div className="font-medium">{goal.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-3">
                    Nivel de experiencia *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {EXPERIENCE_LEVELS.map((level) => (
                      <button
                        key={level.value}
                        onClick={() => updateRoutineData('experience', level.value)}
                        className={`p-4 rounded-xl text-center transition-all ${
                          routineData.experience === level.value
                            ? 'bg-primary-500/20 border border-primary-500/40 text-primary-500'
                            : 'bg-dark-700/50 border border-dark-600 text-white hover:bg-dark-700'
                        }`}
                      >
                        <div className="font-medium">{level.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={nextStep}
                  className="btn-primary"
                >
                  Siguiente
                </button>
              </div>
            </motion.div>
          )}

          {/* Paso 2: Frecuencia y duración */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="card p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Frecuencia y Tiempo</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-3">
                    Días por semana *
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                    {TRAINING_FREQUENCIES.map((freq) => (
                      <button
                        key={freq.value}
                        onClick={() => updateRoutineData('frequency', freq.value)}
                        className={`p-4 rounded-xl text-center transition-all ${
                          routineData.frequency === freq.value
                            ? 'bg-primary-500/20 border border-primary-500/40 text-primary-500'
                            : 'bg-dark-700/50 border border-dark-600 text-white hover:bg-dark-700'
                        }`}
                      >
                        <Calendar className="mx-auto mb-2" size={20} />
                        <div className="font-bold text-xl">{freq.value}</div>
                        <div className="text-xs">días</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-3">
                    Duración por sesión: {routineData.duration} minutos
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="180"
                    step="15"
                    value={routineData.duration}
                    onChange={(e) => updateRoutineData('duration', parseInt(e.target.value))}
                    className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-dark-400 mt-1">
                    <span>15 min</span>
                    <span>60 min</span>
                    <span>120 min</span>
                    <span>180 min</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <button onClick={prevStep} className="btn-secondary">
                  Anterior
                </button>
                <button onClick={nextStep} className="btn-primary">
                  Siguiente
                </button>
              </div>
            </motion.div>
          )}

          {/* Paso 3: Músculos prioritarios */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="card p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Músculos Prioritarios</h2>
              <p className="text-dark-400 mb-6">
                Selecciona hasta 4 grupos musculares que quieres priorizar (opcional)
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                {Object.entries(MUSCLE_GROUPS).map(([key, value]) => (
                  <button
                    key={value}
                    onClick={() => handleMuscleToggle(value)}
                    disabled={!routineData.priorityMuscles.includes(value) && routineData.priorityMuscles.length >= 4}
                    className={`p-4 rounded-xl text-center transition-all ${
                      routineData.priorityMuscles.includes(value)
                        ? 'bg-primary-500/20 border border-primary-500/40 text-primary-500'
                        : routineData.priorityMuscles.length >= 4
                        ? 'bg-dark-700/30 border border-dark-600 text-dark-500 cursor-not-allowed'
                        : 'bg-dark-700/50 border border-dark-600 text-white hover:bg-dark-700'
                    }`}
                  >
                    <Dumbbell className="mx-auto mb-2" size={20} />
                    <div className="font-medium capitalize">{key.toLowerCase()}</div>
                  </button>
                ))}
              </div>

              {routineData.priorityMuscles.length === 0 && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
                  <p className="text-blue-400 text-sm">
                    💡 Si no seleccionas músculos, la IA creará una rutina balanceada automáticamente
                  </p>
                </div>
              )}

              {routineData.priorityMuscles.length > 0 && (
                <div className="bg-primary-500/10 border border-primary-500/20 rounded-xl p-4 mb-6">
                  <p className="text-primary-400 text-sm">
                    ✅ Músculos priorizados: {routineData.priorityMuscles.join(', ')}
                    {routineData.priorityMuscles.length >= 4 && ' (máximo alcanzado)'}
                  </p>
                </div>
              )}

              <div className="flex justify-between">
                <button onClick={prevStep} className="btn-secondary">
                  Anterior
                </button>
                <button 
                  className="btn-gray flex items-center space-x-2 opacity-50 cursor-not-allowed"
                  disabled={true}
                >
                  <AlertCircle size={16} />
                  <span>IA en mantenimiento</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* Paso 4: Rutina generada */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">
                    {routineData.name || 'Rutina Generada'}
                  </h2>
                  <div className="flex space-x-2">
                    <button 
                      onClick={saveRoutine}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Save size={16} />
                      <span>{editingRoutine ? 'Actualizar' : 'Guardar'}</span>
                    </button>
                    <button 
                      onClick={resetForm}
                      className="btn-secondary flex items-center space-x-2"
                    >
                      <Plus size={16} />
                      <span>Nueva Rutina</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-dark-700/30 rounded-xl p-4 text-center">
                    <Calendar className="mx-auto mb-2 text-primary-500" size={24} />
                    <div className="text-xl font-bold text-white">{routineData.frequency}</div>
                    <div className="text-xs text-dark-400">días/semana</div>
                  </div>
                  <div className="bg-dark-700/30 rounded-xl p-4 text-center">
                    <Clock className="mx-auto mb-2 text-primary-500" size={24} />
                    <div className="text-xl font-bold text-white">{routineData.duration}</div>
                    <div className="text-xs text-dark-400">min/sesión</div>
                  </div>
                  <div className="bg-dark-700/30 rounded-xl p-4 text-center">
                    <TrendingUp className="mx-auto mb-2 text-primary-500" size={24} />
                    <div className="text-xl font-bold text-white capitalize">{routineData.goal}</div>
                    <div className="text-xs text-dark-400">objetivo</div>
                  </div>
                </div>

                {/* Resumen de la rutina */}
                <div className="bg-primary-500/10 border border-primary-500/20 rounded-xl p-4 mb-6">
                  <h4 className="text-lg font-semibold text-primary-400 mb-2">📋 Resumen del Plan</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-dark-400">Total de ejercicios:</span>
                      <div className="text-white font-medium">
                        {generatedWorkouts.reduce((acc, w) => acc + w.exercises.filter(e => e.type !== 'warmup' && e.type !== 'cooldown').length, 0)}
                      </div>
                    </div>
                    <div>
                      <span className="text-dark-400">Series totales:</span>
                      <div className="text-white font-medium">
                        {generatedWorkouts.reduce((acc, w) => acc + w.totalSets, 0)} por semana
                      </div>
                    </div>
                    <div>
                      <span className="text-dark-400">Calorías estimadas:</span>
                      <div className="text-white font-medium">
                        {generatedWorkouts.reduce((acc, w) => acc + w.caloriesBurned, 0)} por semana
                      </div>
                    </div>
                    <div>
                      <span className="text-dark-400">Nivel de intensidad:</span>
                      <div className="text-primary-400 font-medium">
                        {'⭐'.repeat(Math.round(generatedWorkouts.reduce((acc, w) => acc + w.difficulty, 0) / generatedWorkouts.length))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Workouts generados */}
              <div className="space-y-4">
                {generatedWorkouts.map((workout) => (
                  <div key={workout.id} className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1">
                          {workout.day} - {workout.workoutType}
                        </h3>
                        <p className="text-sm text-primary-400">
                          {workout.muscles.join(' • ')}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-4 text-sm text-dark-400 mb-2">
                          <span className="flex items-center space-x-1">
                            <Clock size={16} />
                            <span>{workout.estimatedDuration} min</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Dumbbell size={16} />
                            <span>{workout.totalSets} series</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <TrendingUp size={16} />
                            <span>{workout.caloriesBurned} kcal</span>
                          </span>
                        </div>
                        <div className="text-xs text-dark-500">
                          Dificultad: {'⭐'.repeat(workout.difficulty)}/5
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {workout.exercises.map((exercise, index) => (
                        <div 
                          key={exercise.id} 
                          className={`rounded-xl p-4 ${
                            exercise.type === 'warmup' ? 'bg-blue-500/10 border border-blue-500/20' :
                            exercise.type === 'cooldown' ? 'bg-green-500/10 border border-green-500/20' :
                            exercise.type === 'compound' ? 'bg-primary-500/10 border border-primary-500/20' :
                            'bg-dark-700/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                                exercise.type === 'warmup' ? 'bg-blue-500 text-white' :
                                exercise.type === 'cooldown' ? 'bg-green-500 text-white' :
                                exercise.type === 'compound' ? 'bg-primary-500 text-white' :
                                'bg-dark-600 text-dark-300'
                              }`}>
                                {index + 1}
                              </div>
                              <div>
                                <h4 className="font-medium text-white">{exercise.name}</h4>
                                <div className="flex items-center space-x-3 text-xs text-dark-400">
                                  <span className="capitalize">{exercise.muscle}</span>
                                  <span>•</span>
                                  <span className="capitalize">{exercise.type}</span>
                                  {exercise.rpe && (
                                    <>
                                      <span>•</span>
                                      <span>RPE: {exercise.rpe}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            {exercise.type !== 'warmup' && exercise.type !== 'cooldown' && (
                              <div className="text-right">
                                <div className="text-sm font-medium text-white">
                                  {exercise.weight}
                                </div>
                                <div className="text-xs text-dark-400">
                                  Peso objetivo
                                </div>
                              </div>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                            <div>
                              <span className="text-dark-400">Series: </span>
                              <span className="text-white font-medium">{exercise.sets}</span>
                            </div>
                            <div>
                              <span className="text-dark-400">Reps: </span>
                              <span className="text-white font-medium">{exercise.reps}</span>
                            </div>
                            <div>
                              <span className="text-dark-400">Descanso: </span>
                              <span className="text-white font-medium">{exercise.rest}</span>
                            </div>
                            {exercise.tempo && (
                              <div>
                                <span className="text-dark-400">Tempo: </span>
                                <span className="text-white font-medium">{exercise.tempo}</span>
                              </div>
                            )}
                          </div>
                          
                          {exercise.notes && (
                            <div className="bg-dark-800/50 rounded-lg p-3">
                              <p className="text-xs text-dark-300 italic">
                                💡 <strong>Tip:</strong> {exercise.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Resumen del día */}
                    <div className="mt-4 pt-4 border-t border-dark-700">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="text-center">
                          <div className="text-primary-500 font-bold text-lg">{workout.totalSets}</div>
                          <div className="text-dark-400 text-xs">Series totales</div>
                        </div>
                        <div className="text-center">
                          <div className="text-blue-500 font-bold text-lg">{workout.estimatedDuration}min</div>
                          <div className="text-dark-400 text-xs">Duración total</div>
                        </div>
                        <div className="text-center">
                          <div className="text-green-500 font-bold text-lg">{workout.caloriesBurned}</div>
                          <div className="text-dark-400 text-xs">Calorías aprox.</div>
                        </div>
                        <div className="text-center">
                          <div className="text-yellow-500 font-bold text-lg">{'⭐'.repeat(workout.difficulty)}</div>
                          <div className="text-dark-400 text-xs">Intensidad</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
} 