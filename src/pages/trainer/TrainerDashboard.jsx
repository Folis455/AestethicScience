import React, { useState, useEffect } from 'react'
import { 
  Users, 
  TrendingUp, 
  Calendar, 
  Award,
  MessageCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Star,
  Eye,
  Filter,
  Plus,
  Bell,
  UserPlus,
  X,
  Dumbbell
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { formatDate, formatTimeAgo, generateId } from '../../utils/helpers'
import { 
  trainerService, 
  workoutService, 
  dailyTrackingService, 
  progressService,
  achievementsService
} from '../../utils/storage'

export default function TrainerDashboard() {
  const { user } = useAuth()
  const [selectedPeriod, setSelectedPeriod] = useState('week')
  const [clients, setClients] = useState([])
  const [stats, setStats] = useState({})
  const [recentActivity, setRecentActivity] = useState([])
  const [weeklyOverview, setWeeklyOverview] = useState([])
  const [showAddClientModal, setShowAddClientModal] = useState(false)
  const [showSuccess, setShowSuccess] = useState('')
  const [newClientData, setNewClientData] = useState({
    name: '',
    email: '',
    phone: '',
    currentPlan: 'Standard',
    goalWeight: '',
    weeklyGoal: 4
  })

  useEffect(() => {
    loadDashboardData()
  }, [selectedPeriod])

  const loadDashboardData = () => {
    // Cargar clientes del entrenador
    const trainerClients = trainerService.getClients()
    setClients(trainerClients)

    // Calcular estadísticas dinámicas
    const totalClients = trainerClients.length
    const activeClients = trainerClients.filter(c => c.status === 'active').length
    const averageAdherence = trainerClients.length > 0 
      ? Math.round(trainerClients.reduce((acc, c) => acc + (c.adherence || 0), 0) / trainerClients.length)
      : 0

    // Calcular sesiones semanales
    const weeklySessions = trainerClients.reduce((acc, c) => acc + (c.completedWorkouts || 0), 0)
    
    // Calcular feedback pendiente
    const pendingFeedback = trainerClients.filter(c => c.concerns && c.concerns.length > 0).length

    // Calcular total de logros
    const totalAchievements = trainerClients.reduce((acc, c) => acc + (c.achievements?.length || 0), 0)

    setStats({
      totalClients,
      activeClients,
      averageAdherence,
      weeklySessions,
      pendingFeedback,
      totalAchievements
    })

    // Generar actividad reciente realista
    generateRecentActivity(trainerClients)
    
    // Generar overview semanal
    generateWeeklyOverview(trainerClients)
  }

  const generateRecentActivity = (clientList) => {
    const activities = []
    const now = new Date()

    clientList.forEach(client => {
      // Entrenamientos completados
      if (client.completedWorkouts > 0) {
        activities.push({
          id: `workout-${client.id}`,
          type: 'workout',
          icon: <Dumbbell className="text-green-400" size={16} />,
          title: `${client.name} completó un entrenamiento`,
          subtitle: `${client.adherence}% de adherencia esta semana`,
          time: new Date(now.getTime() - Math.random() * 6 * 60 * 60 * 1000), // Últimas 6 horas
          client: client.name
        })
      }

      // Inquietudes reportadas
      if (client.concerns && client.concerns.length > 0) {
        activities.push({
          id: `concern-${client.id}`,
          type: 'concern',
          icon: <AlertTriangle className="text-orange-400" size={16} />,
          title: `${client.name} reportó una inquietud`,
          subtitle: client.concerns[0].substring(0, 50) + '...',
          time: new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000), // Último día
          client: client.name
        })
      }

      // Progreso de peso
      if (client.currentWeight && client.startWeight) {
        const weightChange = client.currentWeight - client.startWeight
        if (weightChange !== 0) {
          activities.push({
            id: `progress-${client.id}`,
            type: 'progress',
            icon: <TrendingUp className="text-blue-400" size={16} />,
            title: `${client.name} ${weightChange > 0 ? 'ganó' : 'perdió'} peso`,
            subtitle: `${Math.abs(weightChange).toFixed(1)}kg desde el inicio`,
            time: new Date(now.getTime() - Math.random() * 48 * 60 * 60 * 1000), // Últimos 2 días
            client: client.name
          })
        }
      }

      // Logros desbloqueados
      if (client.achievements && client.achievements.length > 0) {
        activities.push({
          id: `achievement-${client.id}`,
          type: 'achievement',
          icon: <Award className="text-primary-400" size={16} />,
          title: `${client.name} desbloqueó un logro`,
          subtitle: client.achievements[client.achievements.length - 1],
          time: new Date(now.getTime() - Math.random() * 72 * 60 * 60 * 1000), // Últimos 3 días
          client: client.name
        })
      }
    })

    // Ordenar por tiempo y tomar los más recientes
    const sortedActivities = activities
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 8)

    setRecentActivity(sortedActivities)
  }

  const generateWeeklyOverview = (clientList) => {
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
    const overview = days.map((day, index) => {
      // Simular entrenamientos programados y completados por día
      const scheduledWorkouts = Math.floor(clientList.length * 0.6) // 60% de clientes entrenan por día
      const completedWorkouts = Math.floor(scheduledWorkouts * (0.7 + Math.random() * 0.3)) // 70-100% completado
      
      return {
        day,
        scheduled: scheduledWorkouts,
        completed: completedWorkouts,
        adherence: scheduledWorkouts > 0 ? Math.round((completedWorkouts / scheduledWorkouts) * 100) : 0
      }
    })

    setWeeklyOverview(overview)
  }

  const addClient = () => {
    if (!newClientData.name || !newClientData.email) {
      setShowSuccess('Completa nombre y email')
      setTimeout(() => setShowSuccess(''), 3000)
      return
    }

    const newClient = {
      id: generateId(),
      ...newClientData,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(newClientData.name)}&background=f59e0b&color=111827`,
      joinDate: new Date().toISOString().split('T')[0],
      status: 'active',
      lastActivity: new Date(),
      currentWeight: 0,
      startWeight: 0,
      completedWorkouts: 0,
      adherence: 0,
      totalSessions: 0,
      nextSession: new Date(Date.now() + 24 * 60 * 60 * 1000),
      concerns: [],
      achievements: [],
      progress: { weight: [], workouts: [] }
    }

    const success = trainerService.addClient(newClient)
    if (success) {
      setShowSuccess('Cliente agregado exitosamente')
      setShowAddClientModal(false)
      setNewClientData({
        name: '',
        email: '',
        phone: '',
        currentPlan: 'Standard',
        goalWeight: '',
        weeklyGoal: 4
      })
      loadDashboardData()
      setTimeout(() => setShowSuccess(''), 3000)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Success Message */}
        {showSuccess && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50">
            {showSuccess}
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard del Entrenador</h1>
          <p className="text-dark-400">Panel de control para gestionar tus clientes</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">Total Clientes</p>
                <p className="text-2xl font-bold text-white">{stats.totalClients || 0}</p>
              </div>
              <Users className="text-primary-500" size={32} />
            </div>
            <div className="mt-4">
              <span className="text-green-400 text-sm">
                {stats.activeClients || 0} activos
              </span>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">Adherencia Promedio</p>
                <p className="text-2xl font-bold text-white">{stats.averageAdherence || 0}%</p>
              </div>
              <Target className="text-blue-500" size={32} />
            </div>
            <div className="mt-4">
              <div className="w-full bg-dark-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats.averageAdherence || 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">Sesiones Semanales</p>
                <p className="text-2xl font-bold text-white">{stats.weeklySessions || 0}</p>
              </div>
              <Calendar className="text-green-500" size={32} />
            </div>
            <div className="mt-4">
              <span className="text-green-400 text-sm">
                Esta semana
              </span>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-dark-400 text-sm">Feedback Pendiente</p>
                <p className="text-2xl font-bold text-white">{stats.pendingFeedback || 0}</p>
              </div>
              <MessageCircle className="text-orange-500" size={32} />
            </div>
            <div className="mt-4">
              <span className="text-orange-400 text-sm">
                Requiere atención
              </span>
            </div>
          </div>
        </div>

        {/* Overview Semanal */}
        <div className="card p-6 mb-8">
          <h3 className="text-xl font-semibold text-white mb-6">Overview Semanal de Entrenamientos</h3>
          <div className="grid grid-cols-7 gap-4">
            {weeklyOverview.map((day, index) => (
              <div key={index} className="text-center">
                <div className="text-sm text-dark-400 mb-2">{day.day}</div>
                <div className="space-y-2">
                  <div className="bg-dark-700 rounded-lg p-3">
                    <div className="text-lg font-bold text-white">{day.completed}</div>
                    <div className="text-xs text-dark-400">/{day.scheduled} programados</div>
                  </div>
                  <div className="w-full bg-dark-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        day.adherence >= 80 ? 'bg-green-500' : 
                        day.adherence >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${day.adherence}%` }}
                    />
                  </div>
                  <div className="text-xs text-dark-400">{day.adherence}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Actividad Reciente */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Actividad Reciente</h3>
              <button className="text-primary-500 text-sm hover:text-primary-400">
                Ver todo
              </button>
            </div>
            
            <div className="space-y-4">
              {recentActivity.length > 0 ? recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 bg-dark-700/50 rounded-xl">
                  <div className="flex-shrink-0 mt-1">
                    {activity.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium">{activity.title}</p>
                    <p className="text-dark-400 text-xs mt-1">{activity.subtitle}</p>
                    <p className="text-dark-500 text-xs mt-1">{formatTimeAgo(activity.time)}</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-dark-400">
                  <Clock size={32} className="mx-auto mb-2 opacity-50" />
                  <p>No hay actividad reciente</p>
                </div>
              )}
            </div>
          </div>

          {/* Clientes Destacados */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Clientes Destacados</h3>
              <button 
                onClick={() => setShowAddClientModal(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus size={16} />
                <span>Nuevo Cliente</span>
              </button>
            </div>

            <div className="space-y-4">
              {clients.slice(0, 5).map((client) => (
                <div key={client.id} className="flex items-center space-x-3 p-3 bg-dark-700/50 rounded-xl">
                  <img
                    src={client.avatar}
                    alt={client.name}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-white">{client.name}</p>
                      <span className={`text-sm font-medium ${
                        client.adherence >= 80 ? 'text-green-400' : 
                        client.adherence >= 60 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {client.adherence}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-dark-400">
                      <span>{client.currentPlan}</span>
                      <span>{client.completedWorkouts}/{client.weeklyGoal} entrenamientos</span>
                    </div>
                  </div>
                </div>
              ))}
              
              {clients.length === 0 && (
                <div className="text-center py-8 text-dark-400">
                  <Users size={32} className="mx-auto mb-2 opacity-50" />
                  <p>No tienes clientes registrados</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Agregar Cliente */}
        {showAddClientModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-dark-800 rounded-2xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">Nuevo Cliente</h3>
                <button
                  onClick={() => setShowAddClientModal(false)}
                  className="btn-ghost p-2"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-dark-400 mb-2">Nombre completo</label>
                  <input
                    type="text"
                    value={newClientData.name}
                    onChange={(e) => setNewClientData({...newClientData, name: e.target.value})}
                    className="input-primary w-full"
                    placeholder="Juan Pérez"
                  />
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">Email</label>
                  <input
                    type="email"
                    value={newClientData.email}
                    onChange={(e) => setNewClientData({...newClientData, email: e.target.value})}
                    className="input-primary w-full"
                    placeholder="juan@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">Teléfono</label>
                  <input
                    type="tel"
                    value={newClientData.phone}
                    onChange={(e) => setNewClientData({...newClientData, phone: e.target.value})}
                    className="input-primary w-full"
                    placeholder="+54 9 11 1234-5678"
                  />
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">Plan</label>
                  <select
                    value={newClientData.currentPlan}
                    onChange={(e) => setNewClientData({...newClientData, currentPlan: e.target.value})}
                    className="input-primary w-full"
                  >
                    <option value="Standard">Standard</option>
                    <option value="Premium">Premium</option>
                    <option value="VIP">VIP</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">Objetivo semanal</label>
                  <input
                    type="number"
                    min="1"
                    max="7"
                    value={newClientData.weeklyGoal}
                    onChange={(e) => setNewClientData({...newClientData, weeklyGoal: parseInt(e.target.value)})}
                    className="input-primary w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm text-dark-400 mb-2">Peso objetivo (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newClientData.goalWeight}
                    onChange={(e) => setNewClientData({...newClientData, goalWeight: e.target.value})}
                    className="input-primary w-full"
                    placeholder="70.0"
                  />
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setShowAddClientModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancelar
                </button>
                <button
                  onClick={addClient}
                  className="btn-primary flex-1"
                >
                  Agregar Cliente
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 