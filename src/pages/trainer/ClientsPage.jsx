import React, { useState, useEffect } from 'react'
import { 
  Users, 
  MessageCircle, 
  TrendingUp, 
  Calendar,
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  Mail,
  Phone,
  MapPin,
  Award,
  AlertTriangle,
  Clock,
  Target,
  CheckCircle,
  X,
  Save
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { formatDate, formatTimeAgo } from '../../utils/helpers'
import { trainerService } from '../../utils/storage'

export default function ClientsPage() {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedClient, setSelectedClient] = useState(null)
  const [showClientModal, setShowClientModal] = useState(false)
  const [clients, setClients] = useState([])
  const [showSuccess, setShowSuccess] = useState('')

  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = () => {
    const trainerClients = trainerService.getClients()
    setClients(trainerClients)
  }

  const getStatusColor = (status) => {
    const colors = {
      'active': 'bg-green-500',
      'inactive': 'bg-red-500',
      'pending': 'bg-yellow-500'
    }
    return colors[status] || 'bg-gray-500'
  }

  const getAdherenceColor = (adherence) => {
    if (adherence >= 80) return 'text-green-400'
    if (adherence >= 60) return 'text-yellow-400'
    return 'text-red-400'
  }

  // Filtrar clientes
  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (!matchesSearch) return false
    
    switch (filterStatus) {
      case 'active':
        return client.status === 'active'
      case 'inactive':
        return client.status === 'inactive'
      case 'concerns':
        return client.concerns && client.concerns.length > 0
      default:
        return true
    }
  })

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
          <h1 className="text-3xl font-bold text-white mb-2">Gestión de Clientes</h1>
          <p className="text-dark-400">Supervisa el progreso de tus clientes</p>
          
          <div className="flex justify-between items-center mt-6">
            <div className="flex space-x-4">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg ${filterStatus === 'all' ? 'bg-primary-500 text-white' : 'bg-dark-700 text-dark-300'}`}
              >
                Todos ({clients.length})
              </button>
              <button
                onClick={() => setFilterStatus('active')}
                className={`px-4 py-2 rounded-lg ${filterStatus === 'active' ? 'bg-primary-500 text-white' : 'bg-dark-700 text-dark-300'}`}
              >
                Activos ({clients.filter(c => c.status === 'active').length})
              </button>
              <button
                onClick={() => setFilterStatus('inactive')}
                className={`px-4 py-2 rounded-lg ${filterStatus === 'inactive' ? 'bg-primary-500 text-white' : 'bg-dark-700 text-dark-300'}`}
              >
                Inactivos ({clients.filter(c => c.status === 'inactive').length})
              </button>
            </div>

            <button 
              onClick={() => window.location.href = '/trainer/dashboard'}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus size={16} />
              <span>Agregar Cliente</span>
            </button>
          </div>
        </div>

        {/* Búsqueda */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-400" size={20} />
            <input
              type="text"
              placeholder="Buscar clientes por nombre o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-dark-800 border border-dark-700 rounded-xl text-white placeholder-dark-400 focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>

        {/* Lista de clientes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredClients.map((client) => (
            <div key={client.id} className="card p-6 hover:shadow-xl transition-all duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <img
                      src={client.avatar}
                      alt={client.name}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(client.status)} rounded-full border-2 border-dark-800`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{client.name}</h3>
                    <p className="text-sm text-dark-400">{client.currentPlan}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => {
                    setSelectedClient(client)
                    setShowClientModal(true)
                  }}
                  className="btn-ghost p-2"
                >
                  <Eye size={16} />
                </button>
              </div>

              {/* Información básica */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-dark-400">Adherencia</span>
                  <span className={`font-semibold ${getAdherenceColor(client.adherence)}`}>
                    {client.adherence}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-dark-400">Entrenamientos</span>
                  <span className="text-white">{client.completedWorkouts}/{client.weeklyGoal}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-dark-400">Peso actual</span>
                  <span className="text-white">{client.currentWeight}kg</span>
                </div>

                {client.concerns && client.concerns.length > 0 && (
                  <div className="flex items-center space-x-2 text-orange-400">
                    <AlertTriangle size={16} />
                    <span className="text-sm">{client.concerns.length} inquietud(es)</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm text-dark-400">
                  <span>Última actividad</span>
                  <span>{formatTimeAgo(client.lastActivity)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {filteredClients.length === 0 && (
          <div className="card p-8 text-center">
            <Users className="mx-auto mb-4 text-dark-500" size={48} />
            <h3 className="text-lg font-medium text-white mb-2">
              No se encontraron clientes
            </h3>
            <p className="text-dark-400">
              {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Aún no tienes clientes registrados'}
            </p>
          </div>
        )}

        {/* Modal simplificado de cliente */}
        {showClientModal && selectedClient && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-dark-800 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">{selectedClient.name}</h2>
                <button
                  onClick={() => {
                    setShowClientModal(false)
                    setSelectedClient(null)
                  }}
                  className="btn-ghost p-2"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Información personal */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Información Personal</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Mail size={16} className="text-dark-400" />
                      <span className="text-dark-300">{selectedClient.email}</span>
                    </div>
                    {selectedClient.phone && (
                      <div className="flex items-center space-x-2">
                        <Phone size={16} className="text-dark-400" />
                        <span className="text-dark-300">{selectedClient.phone}</span>
                      </div>
                    )}
                    {selectedClient.location && (
                      <div className="flex items-center space-x-2">
                        <MapPin size={16} className="text-dark-400" />
                        <span className="text-dark-300">{selectedClient.location}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <Calendar size={16} className="text-dark-400" />
                      <span className="text-dark-300">Desde {formatDate(new Date(selectedClient.joinDate))}</span>
                    </div>
                  </div>
                </div>

                {/* Progreso */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Progreso</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-dark-400">Plan actual</span>
                      <span className="text-white">{selectedClient.currentPlan}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">Estado</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        selectedClient.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {selectedClient.status === 'active' ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">Adherencia</span>
                      <span className={`font-semibold ${getAdherenceColor(selectedClient.adherence)}`}>
                        {selectedClient.adherence}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">Peso actual</span>
                      <span className="text-white">{selectedClient.currentWeight}kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">Objetivo</span>
                      <span className="text-white">{selectedClient.goalWeight}kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-400">Entrenamientos</span>
                      <span className="text-white">{selectedClient.completedWorkouts}/{selectedClient.weeklyGoal}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Inquietudes */}
              {selectedClient.concerns && selectedClient.concerns.length > 0 && (
                <div className="mt-6 pt-6 border-t border-dark-600">
                  <h3 className="text-lg font-semibold text-white mb-3">Inquietudes</h3>
                  <div className="space-y-2">
                    {selectedClient.concerns.map((concern, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <AlertTriangle size={16} className="text-orange-400 mt-0.5 flex-shrink-0" />
                        <span className="text-orange-400 text-sm">{concern}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notas */}
              {selectedClient.notes && (
                <div className="mt-6 pt-6 border-t border-dark-600">
                  <h3 className="text-lg font-semibold text-white mb-3">Notas del Entrenador</h3>
                  <p className="text-dark-300 text-sm leading-relaxed">{selectedClient.notes}</p>
                </div>
              )}

              {/* Acciones */}
              <div className="flex items-center justify-end space-x-3 mt-6 pt-6 border-t border-dark-600">
                <button className="btn-secondary flex items-center space-x-2">
                  <Edit size={16} />
                  <span>Editar</span>
                </button>
                <button className="btn-primary flex items-center space-x-2">
                  <MessageCircle size={16} />
                  <span>Enviar Feedback</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 