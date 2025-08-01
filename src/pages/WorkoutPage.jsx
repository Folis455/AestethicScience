import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Dumbbell, 
  Play, 
  Pause, 
  CheckCircle, 
  Clock, 
  Target,
  Plus,
  Calendar,
  TrendingUp,
  Award,
  RotateCcw,
  Volume2,
  VolumeX,
  Timer,
  Zap,
  Edit,
  Save,
  X
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { 
  workoutService, 
  dailyTrackingService,
  achievementsService,
  storage,
  STORAGE_KEYS
} from '../utils/storage'

export default function WorkoutPage() {
  const navigate = useNavigate()
  
  // Estados del entrenamiento activo
  const [activeWorkout, setActiveWorkout] = useState(null)
  const [currentExercise, setCurrentExercise] = useState(0)
  const [currentSet, setCurrentSet] = useState(0)
  const [isResting, setIsResting] = useState(false)
  const [restTimer, setRestTimer] = useState(0)
  const [workoutTimer, setWorkoutTimer] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [completedSets, setCompletedSets] = useState({})
  const [workoutStartTime, setWorkoutStartTime] = useState(null)
  
  // Estados de datos
  const [savedWorkouts, setSavedWorkouts] = useState([])
  const [workoutStats, setWorkoutStats] = useState({})
  const [personalRecords, setPersonalRecords] = useState({})
  const [showSuccess, setShowSuccess] = useState('')
  
  // Estados de edición de peso/reps
  const [editingExercise, setEditingExercise] = useState(null)
  const [tempWeight, setTempWeight] = useState('')
  const [tempReps, setTempReps] = useState('')

  // Cargar datos al montar
  useEffect(() => {
    loadWorkoutData()
  }, [])

  const loadWorkoutData = () => {
    // Cargar rutinas guardadas
    const routines = storage.get(STORAGE_KEYS.SAVED_ROUTINES, [])
    setSavedWorkouts(routines)
    
    // Cargar estadísticas
    setWorkoutStats(workoutService.getWorkoutStats())
    
    // Cargar récords personales
    setPersonalRecords(workoutService.getPersonalRecords())
  }

  const startWorkout = (workout) => {
    setActiveWorkout(workout)
    setCurrentExercise(0)
    setCurrentSet(0)
    setWorkoutTimer(0)
    setCompletedSets({})
    setWorkoutStartTime(new Date())
    
    // Notificar inicio
    setShowSuccess(`¡Entrenamiento iniciado: ${workout.name}!`)
    setTimeout(() => setShowSuccess(''), 3000)
  }

  const completeSet = () => {
    const currentEx = activeWorkout.exercises[currentExercise]
    const exerciseId = currentEx.id
    const setKey = `${exerciseId}-${currentSet}`
    
    // Marcar set como completado
    setCompletedSets(prev => ({
      ...prev,
      [setKey]: {
        completed: true,
        weight: tempWeight || currentEx.weight,
        reps: tempReps || currentEx.reps,
        completedAt: new Date().toISOString()
      }
    }))

    // Verificar récord personal (solo para ejercicios compound)
    if (currentEx.type === 'compound' && tempWeight) {
      const isNewRecord = workoutService.savePersonalRecord(
        currentEx.name, 
        parseFloat(tempWeight),
        tempReps ? parseInt(tempReps) : null
      )
      
      if (isNewRecord) {
        setShowSuccess(`¡Nuevo récord personal en ${currentEx.name}!`)
        setTimeout(() => setShowSuccess(''), 5000)
        // Recargar récords
        setPersonalRecords(workoutService.getPersonalRecords())
      }
    }

    // Limpiar valores temporales
    setTempWeight('')
    setTempReps('')
    setEditingExercise(null)

    // Iniciar descanso
    const restTime = parseRestTime(currentEx.rest)
    setRestTimer(restTime)
    setIsResting(true)
    
    // Avanzar al siguiente set o ejercicio
    if (currentSet + 1 < currentEx.sets) {
      setCurrentSet(currentSet + 1)
    } else {
      if (currentExercise + 1 < activeWorkout.exercises.length) {
        setCurrentExercise(currentExercise + 1)
        setCurrentSet(0)
      } else {
        // Entrenamiento completado
        completeWorkout()
      }
    }
  }

  const completeWorkout = () => {
    const endTime = new Date()
    const duration = Math.round((endTime - workoutStartTime) / 60000) // en minutos
    
    // Calcular sets completados
    const totalSets = Object.keys(completedSets).length
    const exercises = activeWorkout.exercises.filter(e => e.type !== 'warmup' && e.type !== 'cooldown')
    const completedExercises = exercises.filter(ex => 
      Array.from({length: ex.sets}, (_, i) => `${ex.id}-${i}`)
        .every(setKey => completedSets[setKey]?.completed)
    ).length

    // Guardar entrenamiento
    const completedWorkout = {
      name: activeWorkout.name,
      type: activeWorkout.workoutType || activeWorkout.type,
      duration,
      exercises: activeWorkout.exercises.map(ex => ({
        ...ex,
        setsCompleted: Array.from({length: ex.sets}, (_, i) => 
          completedSets[`${ex.id}-${i}`] || { completed: false }
        )
      })),
      totalSets,
      completedExercises,
      caloriesBurned: estimateCaloriesBurned(duration, totalSets),
      completionRate: Math.round((totalSets / exercises.reduce((acc, ex) => acc + ex.sets, 0)) * 100)
    }

    // Guardar en storage
    workoutService.saveCompletedWorkout(completedWorkout)
    
    // Verificar logros
    const newAchievements = achievementsService.checkAndUnlockAchievements()
    if (newAchievements.length > 0) {
      setShowSuccess(`¡Entrenamiento completado! Nuevo logro: ${newAchievements[0].name}!`)
    } else {
      setShowSuccess(`¡Entrenamiento completado! ${totalSets} series en ${duration} minutos`)
    }
    
    // Limpiar estado
    setActiveWorkout(null)
    setCurrentExercise(0)
    setCurrentSet(0)
    setCompletedSets({})
    setWorkoutStartTime(null)
    
    // Recargar estadísticas
    loadWorkoutData()
    
    setTimeout(() => setShowSuccess(''), 5000)
  }

  const skipRest = () => {
    setIsResting(false)
    setRestTimer(0)
  }

  const parseRestTime = (restString) => {
    // Parsear tiempo de descanso (ej: "2-3 min" -> 150 segundos)
    const match = restString.match(/(\d+)/)
    return match ? parseInt(match[1]) * 60 : 120 // default 2 min
  }

  const estimateCaloriesBurned = (duration, sets) => {
    // Estimación simple: ~8 calorías por serie + factor de duración
    return Math.round(sets * 8 + duration * 0.5)
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const startEditingExercise = (exercise) => {
    setEditingExercise(exercise.id)
    setTempWeight(exercise.weight.replace(/[^0-9.]/g, '')) // Extraer solo números
    setTempReps(exercise.reps.split('-')[0]) // Tomar el primer número del rango
  }

  const saveExerciseEdit = () => {
    // En este caso simplemente guardamos los valores temporales
    // que se usarán cuando se complete el set
    setEditingExercise(null)
  }

  // Timer effect
  useEffect(() => {
    let interval = null
    if (activeWorkout) {
      interval = setInterval(() => {
        setWorkoutTimer(prev => prev + 1)
        if (isResting && restTimer > 0) {
          setRestTimer(prev => {
            if (prev <= 1) {
              setIsResting(false)
              if (soundEnabled) {
                // Aquí podrías agregar un sonido de notificación
                console.log('🔔 ¡Descanso terminado!')
              }
              return 0
            }
            return prev - 1
          })
        }
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [activeWorkout, isResting, restTimer, soundEnabled])

  if (activeWorkout) {
    const currentEx = activeWorkout.exercises[currentExercise]
    const progress = ((currentExercise * currentEx.sets + currentSet) / 
                     (activeWorkout.exercises.reduce((acc, ex) => acc + ex.sets, 0))) * 100

    return (
      <div className="min-h-screen bg-dark-900 p-4">
        <div className="max-w-2xl mx-auto">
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

          {/* Header del workout activo */}
          <div className="card p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-bold text-white">{activeWorkout.name}</h1>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="btn-ghost p-2"
                >
                  {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                </button>
                <button
                  onClick={() => setActiveWorkout(null)}
                  className="btn-secondary text-sm"
                >
                  Terminar
                </button>
              </div>
            </div>
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-primary-500">{formatTime(workoutTimer)}</div>
                  <div className="text-xs text-dark-400">Tiempo total</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-white">{currentExercise + 1}/{activeWorkout.exercises.length}</div>
                  <div className="text-xs text-dark-400">Ejercicio</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-white">{currentSet + 1}/{currentEx.sets}</div>
                  <div className="text-xs text-dark-400">Serie</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-500">{Object.keys(completedSets).length}</div>
                  <div className="text-xs text-dark-400">Completadas</div>
                </div>
              </div>
            </div>

            {/* Barra de progreso */}
            <div className="w-full bg-dark-700 rounded-full h-3 mb-2">
              <div 
                className="bg-gradient-to-r from-primary-500 to-primary-400 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-xs text-dark-400 text-center">
              {Math.round(progress)}% completado
            </div>
          </div>

          {/* Ejercicio actual */}
          <div className="card p-6 mb-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">{currentEx.name}</h2>
              <p className="text-primary-500 capitalize">{currentEx.muscle} • {currentEx.type}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <div className="text-xl font-bold text-white">
                    {editingExercise === currentEx.id ? tempReps : currentEx.reps}
                  </div>
                  {editingExercise === currentEx.id ? (
                    <input
                      type="number"
                      value={tempReps}
                      onChange={(e) => setTempReps(e.target.value)}
                      className="input-primary w-16 text-center text-sm"
                      min="1"
                      max="50"
                    />
                  ) : (
                    <button
                      onClick={() => startEditingExercise(currentEx)}
                      className="btn-ghost p-1"
                    >
                      <Edit size={14} />
                    </button>
                  )}
                </div>
                <div className="text-sm text-dark-400">Repeticiones</div>
              </div>
              
              <div className="text-center p-4 bg-dark-700/30 rounded-xl">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <div className="text-xl font-bold text-white">
                    {editingExercise === currentEx.id ? `${tempWeight}kg` : currentEx.weight}
                  </div>
                  {editingExercise === currentEx.id ? (
                    <input
                      type="number"
                      value={tempWeight}
                      onChange={(e) => setTempWeight(e.target.value)}
                      className="input-primary w-16 text-center text-sm"
                      min="0"
                      step="0.5"
                    />
                  ) : (
                    <button
                      onClick={() => startEditingExercise(currentEx)}
                      className="btn-ghost p-1"
                    >
                      <Edit size={14} />
                    </button>
                  )}
                </div>
                <div className="text-sm text-dark-400">Peso</div>
              </div>
            </div>

            {editingExercise === currentEx.id && (
              <div className="flex justify-center mb-4">
                <button
                  onClick={saveExerciseEdit}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Save size={16} />
                  <span>Guardar</span>
                </button>
              </div>
            )}

            {currentEx.notes && (
              <div className="bg-primary-500/10 border border-primary-500/20 rounded-xl p-4 mb-6">
                <p className="text-primary-300 text-sm">
                  💡 <strong>Tip:</strong> {currentEx.notes}
                </p>
              </div>
            )}

            {/* Récord personal */}
            {personalRecords[currentEx.name.toLowerCase()] && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-6">
                <p className="text-yellow-300 text-sm">
                  🏆 <strong>Tu récord:</strong> {personalRecords[currentEx.name.toLowerCase()].weight}kg
                  {personalRecords[currentEx.name.toLowerCase()].reps && 
                    ` x ${personalRecords[currentEx.name.toLowerCase()].reps} reps`
                  }
                </p>
              </div>
            )}

            {/* Timer de descanso */}
            <AnimatePresence>
              {isResting && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="text-center mb-6"
                >
                  <div className="bg-blue-500/20 border border-blue-500/40 rounded-xl p-6">
                    <Timer className="mx-auto mb-2 text-blue-400" size={32} />
                    <div className="text-3xl font-bold text-blue-400 mb-2">
                      {formatTime(restTimer)}
                    </div>
                    <p className="text-blue-300 text-sm mb-4">Tiempo de descanso</p>
                    <button
                      onClick={skipRest}
                      className="btn-secondary text-sm"
                    >
                      Saltar descanso
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Botón de completar serie */}
            {!isResting && (
              <button
                onClick={completeSet}
                className="w-full btn-primary flex items-center justify-center space-x-2 text-lg py-4"
              >
                <CheckCircle size={24} />
                <span>Completar Serie {currentSet + 1}</span>
              </button>
            )}
          </div>

          {/* Lista de ejercicios con progreso */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Progreso del Entrenamiento</h3>
            <div className="space-y-3">
              {activeWorkout.exercises.map((exercise, index) => (
                <div 
                  key={exercise.id}
                  className={`p-3 rounded-xl transition-all ${
                    index === currentExercise ? 'bg-primary-500/20 border border-primary-500/40' :
                    index < currentExercise ? 'bg-green-500/20 border border-green-500/40' :
                    'bg-dark-700/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-white">{exercise.name}</h4>
                      <p className="text-sm text-dark-400">{exercise.sets} series • {exercise.reps} reps</p>
                    </div>
                    <div className="flex space-x-1">
                      {Array.from({ length: exercise.sets }, (_, setIndex) => {
                        const setKey = `${exercise.id}-${setIndex}`
                        const isCompleted = completedSets[setKey]?.completed
                        const isCurrent = index === currentExercise && setIndex === currentSet
                        
                        return (
                          <div
                            key={setIndex}
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              isCompleted ? 'bg-green-500 text-white' :
                              isCurrent ? 'bg-primary-500 text-white' :
                              'bg-dark-600 text-dark-400'
                            }`}
                          >
                            {isCompleted ? '✓' : setIndex + 1}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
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
              Mis Entrenamientos
            </h1>
            <p className="text-dark-400">
              Selecciona una rutina para comenzar tu entrenamiento
            </p>
          </div>
          
          <button 
            onClick={() => navigate('/app/routine-builder')}
            className="mt-4 lg:mt-0 btn-primary flex items-center space-x-2"
          >
            <Plus size={16} />
            <span>Crear Rutina</span>
          </button>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="card p-4 text-center">
            <Calendar className="mx-auto mb-2 text-primary-500" size={24} />
            <div className="text-2xl font-bold text-white">{workoutStats.thisWeek || 0}</div>
            <div className="text-sm text-dark-400">Esta semana</div>
          </div>
          <div className="card p-4 text-center">
            <TrendingUp className="mx-auto mb-2 text-green-500" size={24} />
            <div className="text-2xl font-bold text-white">{workoutStats.totalCalories || 0}</div>
            <div className="text-sm text-dark-400">Calorías quemadas</div>
          </div>
          <div className="card p-4 text-center">
            <Clock className="mx-auto mb-2 text-blue-500" size={24} />
            <div className="text-2xl font-bold text-white">{workoutStats.totalTime || 0}h</div>
            <div className="text-sm text-dark-400">Tiempo total</div>
          </div>
          <div className="card p-4 text-center">
            <Award className="mx-auto mb-2 text-yellow-500" size={24} />
            <div className="text-2xl font-bold text-white">{Object.keys(personalRecords).length}</div>
            <div className="text-sm text-dark-400">Récords personales</div>
          </div>
        </motion.div>

        {/* Lista de entrenamientos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {savedWorkouts.length === 0 ? (
            <div className="card p-8 text-center">
              <Zap className="mx-auto mb-4 text-dark-500" size={48} />
              <h3 className="text-lg font-medium text-white mb-2">
                No tienes rutinas guardadas
              </h3>
              <p className="text-dark-400 mb-4">
                Crea tu primera rutina personalizada con nuestro generador inteligente
              </p>
              <button
                onClick={() => navigate('/app/routine-builder')}
                className="btn-primary flex items-center space-x-2 mx-auto"
              >
                <Zap size={16} />
                <span>Crear Primera Rutina</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {savedWorkouts.map((workout) => (
                <div key={workout.id} className="card p-6 hover:shadow-xl transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{workout.name}</h3>
                      <p className="text-sm text-primary-400">{workout.goal}</p>
                      {workout.createdAt && (
                        <p className="text-xs text-dark-500">
                          Creada: {new Date(workout.createdAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-yellow-500 text-sm">
                        {workout.difficulty ? '⭐'.repeat(workout.difficulty) : '⭐⭐⭐'}/5
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-white">
                        {workout.workouts ? workout.workouts.length : workout.exercises?.length || 0}
                      </div>
                      <div className="text-xs text-dark-400">
                        {workout.workouts ? 'Días' : 'Ejercicios'}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white">{workout.duration || 60}min</div>
                      <div className="text-xs text-dark-400">Duración</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white">
                        {workout.frequency || workout.workouts?.length || 3}
                      </div>
                      <div className="text-xs text-dark-400">Días/semana</div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="text-xs text-dark-400 mb-2">
                      {workout.workouts ? 'Días de entrenamiento:' : 'Ejercicios principales:'}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {workout.workouts ? (
                        workout.workouts.slice(0, 3).map((day, index) => (
                          <span key={index} className="text-xs bg-dark-700 text-dark-300 px-2 py-1 rounded">
                            {day.workoutType}
                          </span>
                        ))
                      ) : workout.exercises ? (
                        workout.exercises.slice(0, 3).map((exercise, index) => (
                          <span key={index} className="text-xs bg-dark-700 text-dark-300 px-2 py-1 rounded">
                            {exercise.name}
                          </span>
                        ))
                      ) : null}
                      {(workout.workouts?.length > 3 || workout.exercises?.length > 3) && (
                        <span className="text-xs bg-dark-700 text-dark-300 px-2 py-1 rounded">
                          +{(workout.workouts?.length || workout.exercises?.length || 0) - 3} más
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Seleccionar día específico para rutinas multi-día */}
                  {workout.workouts && workout.workouts.length > 1 ? (
                    <div className="space-y-2 mb-4">
                      <p className="text-sm text-dark-300">Selecciona el día:</p>
                      {workout.workouts.map((day, index) => (
                        <button
                          key={index}
                          onClick={() => startWorkout({
                            ...day,
                            name: `${workout.name} - ${day.workoutType}`,
                            originalWorkout: workout
                          })}
                          className="w-full btn-secondary text-sm flex items-center justify-between"
                        >
                          <span>{day.day} - {day.workoutType}</span>
                          <Play size={14} />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <button
                      onClick={() => startWorkout(workout.workouts ? workout.workouts[0] : workout)}
                      className="w-full btn-primary flex items-center justify-center space-x-2"
                    >
                      <Play size={16} />
                      <span>Iniciar Entrenamiento</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Sección de récords personales */}
          {Object.keys(personalRecords).length > 0 && (
            <div className="card p-6">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                <Award className="text-yellow-500" size={24} />
                <span>Récords Personales</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(personalRecords).map(([exercise, record]) => (
                  <div key={exercise} className="bg-dark-700/30 rounded-xl p-4">
                    <h4 className="font-medium text-white capitalize">{record.exercise}</h4>
                    <p className="text-2xl font-bold text-yellow-500">
                      {record.weight}kg
                      {record.reps && ` x ${record.reps}`}
                    </p>
                    <p className="text-xs text-dark-400">
                      {new Date(record.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
} 