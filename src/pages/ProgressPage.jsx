import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  Camera, 
  Scale, 
  BarChart3, 
  Calendar,
  Plus,
  Target,
  Award,
  Upload,
  Eye,
  Download,
  Save,
  X,
  CheckCircle
} from 'lucide-react'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { useAuth } from '../contexts/AuthContext'
import { formatDate } from '../utils/helpers'
import { 
  progressService, 
  workoutService,
  dailyTrackingService,
  achievementsService,
  profileService
} from '../utils/storage'

export default function ProgressPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedPeriod, setSelectedPeriod] = useState('3months')
  
  // Estados de datos
  const [progressData, setProgressData] = useState({ weight: [], measurements: [], photos: [] })
  const [progressStats, setProgressStats] = useState({})
  const [workoutStats, setWorkoutStats] = useState({})
  const [showAddModal, setShowAddModal] = useState(false)
  const [addType, setAddType] = useState('weight')
  const [showSuccess, setShowSuccess] = useState('')
  
  // Estados del formulario
  const [formData, setFormData] = useState({
    weight: '',
    bodyFat: '',
    chest: '',
    waist: '',
    arms: '',
    thighs: '',
    notes: ''
  })
  
  // Estados de fotos
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [selectedPhotos, setSelectedPhotos] = useState([])

  useEffect(() => {
    loadProgressData()
  }, [selectedPeriod])

  const loadProgressData = () => {
    // Cargar datos de progreso
    setProgressData(progressService.getProgressData())
    
    // Cargar estadísticas
    setProgressStats(progressService.getProgressStats())
    
    // Cargar estadísticas de entrenamientos
    setWorkoutStats(workoutService.getWorkoutStats())
  }

  const openAddModal = (type) => {
    setAddType(type)
    setShowAddModal(true)
    setFormData({
      weight: '',
      bodyFat: '',
      chest: '',
      waist: '',
      arms: '',
      thighs: '',
      notes: ''
    })
  }

  const handleSaveProgress = () => {
    let success = false
    
    if (addType === 'weight' && formData.weight) {
      // Guardar peso
      progressService.saveProgressEntry('weight', parseFloat(formData.weight), formData.notes)
      success = true
      
      // Si también hay grasa corporal
      if (formData.bodyFat) {
        progressService.saveProgressEntry('measurement_bodyfat', parseFloat(formData.bodyFat), 'Grasa corporal')
      }
    } else if (addType === 'measurements') {
      // Guardar medidas
      const measurements = ['chest', 'waist', 'arms', 'thighs']
      measurements.forEach(measurement => {
        if (formData[measurement]) {
          progressService.saveProgressEntry(`measurement_${measurement}`, parseFloat(formData[measurement]), `${measurement} - ${formData.notes}`)
          success = true
        }
      })
    }
    
    if (success) {
      setShowSuccess(`${addType === 'weight' ? 'Peso' : 'Medidas'} registrado correctamente`)
      setTimeout(() => setShowSuccess(''), 3000)
      
      // Recargar datos
      loadProgressData()
      
      // Verificar logros
      const newAchievements = achievementsService.checkAndUnlockAchievements()
      if (newAchievements.length > 0) {
        setShowSuccess(`¡Nuevo logro desbloqueado: ${newAchievements[0].name}!`)
        setTimeout(() => setShowSuccess(''), 5000)
      }
    }
    
    setShowAddModal(false)
  }

  const handlePhotoUpload = (event) => {
    const files = Array.from(event.target.files)
    if (files.length > 0) {
      // Simular guardado de fotos (en producción sería upload real)
      files.forEach((file, index) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          const photoData = {
            url: e.target.result, // Base64 string
            type: index === 0 ? 'front' : index === 1 ? 'side' : 'back',
            filename: file.name,
            size: file.size
          }
          
          progressService.saveProgressPhoto(photoData)
          
          if (index === files.length - 1) {
            // Último archivo procesado
            loadProgressData()
            setShowSuccess('Fotos subidas correctamente')
            setTimeout(() => setShowSuccess(''), 3000)
          }
        }
        reader.readAsDataURL(file)
      })
    }
  }

  // Filtrar datos por período
  const getFilteredData = (data, period) => {
    const now = new Date()
    let startDate = new Date()
    
    switch (period) {
      case '1month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case '3months':
        startDate.setMonth(now.getMonth() - 3)
        break
      case '6months':
        startDate.setMonth(now.getMonth() - 6)
        break
      case '1year':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate.setMonth(now.getMonth() - 3)
    }
    
    return data.filter(item => new Date(item.date) >= startDate)
  }

  // Preparar datos de peso FORMATEADOS
  const prepareWeightData = () => {
    return progressData.weight.map(entry => ({
      date: formatDate(new Date(entry.date), 'MM/dd'),
      weight: Number(entry.value.toFixed(1)), // FORMATO CORRECTO
      value: Number(entry.value.toFixed(1))
    }))
  }

  // Preparar datos de medidas CORREGIDO
  const prepareMeasurementData = () => {
    if (!progressData.measurements || progressData.measurements.length === 0) {
      return []
    }

    // Agrupar por fecha
    const dataByDate = {}
    
    progressData.measurements.forEach(measurement => {
      const date = formatDate(new Date(measurement.date), 'MM/dd')
      
      if (!dataByDate[date]) {
        dataByDate[date] = { date }
      }
      
      // Mapear tipos a nombres simples
      const typeMapping = {
        'chest': 'chest',
        'waist': 'waist', 
        'bicep_right': 'arms',
        'thigh_right': 'thighs'
      }
      
      const mappedType = typeMapping[measurement.type] || measurement.type
      dataByDate[date][mappedType] = Number(measurement.value.toFixed(1))
    })
    
    // Convertir a array y ordenar por fecha
    return Object.values(dataByDate).sort((a, b) => new Date(a.date) - new Date(b.date))
  }

  // Preparar datos de entrenamientos CORREGIDO
  const prepareWorkoutData = () => {
    const history = workoutService.getWorkoutHistory(30)
    const weeklyData = {}
    
    history.forEach(workout => {
      const date = new Date(workout.date)
      const weekStart = new Date(date)
      weekStart.setDate(date.getDate() - date.getDay())
      const weekKey = formatDate(weekStart, 'MM/dd')
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { week: weekKey, workouts: 0, duration: 0 }
      }
      
      weeklyData[weekKey].workouts += 1
      weeklyData[weekKey].duration += workout.duration || 0
    })
    
    return Object.values(weeklyData).slice(-6)
  }

  // Datos para el gráfico de distribución muscular (simulado basado en entrenamientos)
  const muscleDistribution = [
    { name: 'Pecho', value: 20, color: '#f59e0b' },
    { name: 'Espalda', value: 22, color: '#d97706' },
    { name: 'Piernas', value: 25, color: '#b45309' },
    { name: 'Hombros', value: 15, color: '#92400e' },
    { name: 'Brazos', value: 18, color: '#78350f' },
  ]

  const tabs = [
    { id: 'overview', label: 'Resumen', icon: BarChart3 },
    { id: 'weight', label: 'Peso & Grasa', icon: Scale },
    { id: 'measurements', label: 'Medidas', icon: Target },
    { id: 'workouts', label: 'Entrenamientos', icon: TrendingUp },
    { id: 'photos', label: 'Fotos', icon: Camera },
  ]

  const periods = [
    { value: '1month', label: '1 Mes' },
    { value: '3months', label: '3 Meses' },
    { value: '6months', label: '6 Meses' },
    { value: '1year', label: '1 Año' },
  ]

  // Tooltip personalizado CORREGIDO con unidades apropiadas
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-800 border border-dark-600 rounded-lg p-3 shadow-lg">
          <p className="text-white font-medium">{label}</p>
          {payload.map((entry, index) => {
            // Determinar unidad basada en el nombre del campo
            let unit = ''
            let value = entry.value
            
            if (entry.name && entry.name.includes('cm')) {
              unit = 'cm'
            } else if (entry.name && entry.name.includes('Peso')) {
              unit = 'kg'
            } else if (entry.name && entry.name.includes('Duración')) {
              unit = 'min'
              value = Number(value).toFixed(0)
            } else if (entry.name && entry.name.includes('Entrenamientos')) {
              unit = ''
              value = Number(value).toFixed(0)
            } else {
              value = Number(value).toFixed(1)
            }
            
            return (
              <p key={index} style={{ color: entry.color }}>
                {entry.name}: {value}{unit}
              </p>
            )
          })}
        </div>
      )
    }
    return null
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
              Seguimiento de Progreso
            </h1>
            <p className="text-dark-400">
              Analiza tu evolución y celebra tus logros
            </p>
          </div>
          
          <div className="mt-4 lg:mt-0 flex items-center space-x-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="input-primary"
            >
              {periods.map(period => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
            <div className="relative">
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    openAddModal(e.target.value)
                    e.target.value = '' // Reset
                  }
                }}
                className="btn-primary appearance-none pr-8"
                defaultValue=""
              >
                <option value="" disabled>Registrar</option>
                <option value="weight">Peso</option>
                <option value="measurements">Medidas</option>
              </select>
              <Plus className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" size={16} />
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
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

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card p-4 text-center">
                <Scale className="mx-auto mb-2 text-primary-500" size={24} />
                <div className="text-2xl font-bold text-white">{progressStats.currentWeight || 0}kg</div>
                <div className={`text-sm ${progressStats.weightChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {progressStats.weightChange > 0 ? '+' : ''}{progressStats.weightChange || 0}kg
                </div>
                <div className="text-xs text-dark-400">Peso actual</div>
              </div>
              
              <div className="card p-4 text-center">
                <Target className="mx-auto mb-2 text-primary-500" size={24} />
                <div className="text-2xl font-bold text-white">{progressStats.totalEntries || 0}</div>
                <div className="text-sm text-blue-500">Registros</div>
                <div className="text-xs text-dark-400">Total</div>
              </div>
              
              <div className="card p-4 text-center">
                <TrendingUp className="mx-auto mb-2 text-primary-500" size={24} />
                <div className="text-2xl font-bold text-white">{workoutStats.totalWorkouts || 0}</div>
                <div className="text-sm text-green-500">Entrenamientos</div>
                <div className="text-xs text-dark-400">Total</div>
              </div>
              
              <div className="card p-4 text-center">
                <Camera className="mx-auto mb-2 text-primary-500" size={24} />
                <div className="text-2xl font-bold text-white">{progressStats.photosCount || 0}</div>
                <div className="text-sm text-primary-500">Fotos</div>
                <div className="text-xs text-dark-400">Progreso</div>
              </div>
            </div>

            {/* Weight Chart */}
            {progressData.weight.length > 0 && (
              <div className="card p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Evolución del Peso</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={prepareWeightData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip content={<CustomTooltip />} />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#f59e0b" 
                        strokeWidth={3}
                        dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                        name="Peso"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Distribución Muscular</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={muscleDistribution}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, value }) => `${name} ${value}%`}
                      >
                        {muscleDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Entrenamientos Semanales</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={prepareWorkoutData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="week" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="workouts" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Entrenamientos" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Weight Tab */}
        {activeTab === 'weight' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-white">Peso y Grasa Corporal</h3>
                <button
                  onClick={() => openAddModal('weight')}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus size={16} />
                  <span>Registrar Peso</span>
                </button>
              </div>
              
              {progressData.weight.length === 0 ? (
                <div className="text-center py-8">
                  <Scale className="mx-auto mb-4 text-dark-500" size={48} />
                  <p className="text-dark-400">No hay registros de peso</p>
                  <p className="text-dark-500 text-sm">Registra tu primer peso para ver el progreso</p>
                </div>
              ) : (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={prepareWeightData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip content={<CustomTooltip />} />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#f59e0b" 
                        strokeWidth={3}
                        name="Peso (kg)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Measurements Tab */}
        {activeTab === 'measurements' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-white">Medidas Corporales</h3>
                <button
                  onClick={() => openAddModal('measurements')}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Plus size={16} />
                  <span>Registrar Medidas</span>
                </button>
              </div>
              
              {progressData.measurements.length === 0 ? (
                <div className="text-center py-8">
                  <Target className="mx-auto mb-4 text-dark-500" size={48} />
                  <p className="text-dark-400">No hay medidas registradas</p>
                  <p className="text-dark-500 text-sm">Registra tus primeras medidas para hacer seguimiento</p>
                </div>
              ) : (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={prepareMeasurementData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="date" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="chest" stroke="#f59e0b" name="Pecho (cm)" strokeWidth={2} />
                      <Line type="monotone" dataKey="waist" stroke="#10b981" name="Cintura (cm)" strokeWidth={2} />
                      <Line type="monotone" dataKey="arms" stroke="#3b82f6" name="Brazos (cm)" strokeWidth={2} />
                      <Line type="monotone" dataKey="thighs" stroke="#8b5cf6" name="Muslos (cm)" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Workouts Tab */}
        {activeTab === 'workouts' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Frecuencia Semanal</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={prepareWorkoutData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="week" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="workouts" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Entrenamientos" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Duración Total</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={prepareWorkoutData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="week" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="duration" fill="#10b981" radius={[4, 4, 0, 0]} name="Duración (min)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Photos Tab */}
        {activeTab === 'photos' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">Fotos de Progreso</h3>
                <label className="btn-primary flex items-center space-x-2 cursor-pointer">
                  <Upload size={16} />
                  <span>Subir Fotos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {progressData.photos.length === 0 ? (
                <div className="text-center py-8">
                  <Camera className="mx-auto mb-4 text-dark-500" size={48} />
                  <p className="text-dark-400">No hay fotos de progreso</p>
                  <p className="text-dark-500 text-sm">Sube tus primeras fotos para documentar tu transformación</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {progressData.photos.map((photo) => (
                    <div key={photo.id} className="bg-dark-700/30 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium text-white">
                          {formatDate(new Date(photo.date))}
                        </h4>
                        <div className="flex space-x-2">
                          <button className="btn-ghost">
                            <Eye size={16} />
                          </button>
                          <button className="btn-ghost">
                            <Download size={16} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center">
                          <div className="w-full h-48 bg-dark-600 rounded-lg mb-2 overflow-hidden">
                            {photo.url ? (
                              <img 
                                src={photo.url} 
                                alt="Progreso frontal" 
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Camera className="text-dark-400" size={32} />
                              </div>
                            )}
                          </div>
                          <span className="text-sm text-dark-400">
                            {photo.type === 'front' ? 'Frontal' : photo.type === 'side' ? 'Lateral' : 'Posterior'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Modal para agregar progreso */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-dark-800 rounded-2xl w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  Registrar {addType === 'weight' ? 'Peso' : 'Medidas'}
                </h3>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {addType === 'weight' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-dark-300 mb-2">
                        Peso (kg) *
                      </label>
                      <input
                        type="number"
                        value={formData.weight}
                        onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                        className="input-primary w-full"
                        placeholder="75.5"
                        step="0.1"
                        min="0"
                        max="300"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-dark-300 mb-2">
                        Grasa corporal (%) - Opcional
                      </label>
                      <input
                        type="number"
                        value={formData.bodyFat}
                        onChange={(e) => setFormData(prev => ({ ...prev, bodyFat: e.target.value }))}
                        className="input-primary w-full"
                        placeholder="15.0"
                        step="0.1"
                        min="0"
                        max="50"
                      />
                    </div>
                  </>
                )}

                {addType === 'measurements' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                          Pecho (cm)
                        </label>
                        <input
                          type="number"
                          value={formData.chest}
                          onChange={(e) => setFormData(prev => ({ ...prev, chest: e.target.value }))}
                          className="input-primary w-full"
                          placeholder="100"
                          step="0.5"
                          min="0"
                          max="200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                          Cintura (cm)
                        </label>
                        <input
                          type="number"
                          value={formData.waist}
                          onChange={(e) => setFormData(prev => ({ ...prev, waist: e.target.value }))}
                          className="input-primary w-full"
                          placeholder="80"
                          step="0.5"
                          min="0"
                          max="200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                          Brazos (cm)
                        </label>
                        <input
                          type="number"
                          value={formData.arms}
                          onChange={(e) => setFormData(prev => ({ ...prev, arms: e.target.value }))}
                          className="input-primary w-full"
                          placeholder="35"
                          step="0.5"
                          min="0"
                          max="100"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                          Muslos (cm)
                        </label>
                        <input
                          type="number"
                          value={formData.thighs}
                          onChange={(e) => setFormData(prev => ({ ...prev, thighs: e.target.value }))}
                          className="input-primary w-full"
                          placeholder="55"
                          step="0.5"
                          min="0"
                          max="100"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Notas (opcional)
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    className="input-primary w-full resize-none"
                    rows={3}
                    placeholder="Cualquier observación adicional..."
                  />
                </div>
              </div>

              <div className="flex items-center space-x-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveProgress}
                  disabled={
                    (addType === 'weight' && !formData.weight) ||
                    (addType === 'measurements' && !formData.chest && !formData.waist && !formData.arms && !formData.thighs)
                  }
                  className="btn-primary flex-1 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <Save size={16} />
                  <span>Guardar</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 