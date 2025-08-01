import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MessageCircle, 
  Send, 
  Star, 
  Calendar, 
  CheckCircle,
  AlertTriangle,
  Heart,
  ThumbsUp,
  User,
  Clock,
  Filter,
  Plus,
  TrendingUp,
  Reply,
  Eye
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { formatTimeAgo, formatDate, generateId } from '../../utils/helpers'
import { trainerService } from '../../utils/storage'

export function FeedbackSystem() {
  const { user, userType } = useAuth()
  const [activeTab, setActiveTab] = useState('received')
  const [newMessage, setNewMessage] = useState('')
  const [selectedRating, setSelectedRating] = useState(0)
  const [messageType, setMessageType] = useState('general')
  const [isComposing, setIsComposing] = useState(false)
  const [feedbackData, setFeedbackData] = useState([])
  const [sentMessages, setSentMessages] = useState([])
  const [showSuccess, setShowSuccess] = useState('')
  const [clients, setClients] = useState([])
  const [selectedClient, setSelectedClient] = useState('')
  const [replyingTo, setReplyingTo] = useState(null)

  useEffect(() => {
    loadFeedbackData()
    if (userType === 'trainer') {
      loadClients()
    }
  }, [userType])

  const loadFeedbackData = () => {
    const messages = trainerService.getFeedbackMessages()
    
    if (userType === 'client') {
      // Cliente ve mensajes enviados a él y los que él envió
      const receivedMessages = messages.filter(m => 
        (m.toId === user?.id || m.toId === 'client-demo') && m.fromType === 'trainer'
      )
      const sent = messages.filter(m => 
        (m.fromId === user?.id || m.fromId === 'client-demo') && m.fromType === 'client'
      )
      
      setFeedbackData(receivedMessages)
      setSentMessages(sent)
    } else {
      // Entrenador ve mensajes de sus clientes y los que él envió
      const receivedMessages = messages.filter(m => 
        (m.toId === user?.id || m.toId === 'trainer-1') && m.fromType === 'client'
      )
      const sent = messages.filter(m => 
        (m.fromId === user?.id || m.fromId === 'trainer-1') && m.fromType === 'trainer'
      )
      
      setFeedbackData(receivedMessages)
      setSentMessages(sent)
    }
  }

  const loadClients = () => {
    if (userType === 'trainer') {
      const trainerClients = trainerService.getClients()
      setClients(trainerClients)
      if (trainerClients.length > 0 && !selectedClient) {
        setSelectedClient(trainerClients[0].id)
      }
    }
  }

  const markMessageAsRead = (messageId) => {
    const success = trainerService.markMessageAsRead(messageId)
    if (success) {
      loadFeedbackData()
    }
  }

  const handleSendMessage = () => {
    if (!newMessage.trim()) return

    if (userType === 'trainer' && !selectedClient) {
      setShowSuccess('Por favor selecciona un cliente')
      setTimeout(() => setShowSuccess(''), 3000)
      return
    }

    const newFeedbackMessage = {
      id: generateId(),
      type: messageType,
      from: user?.name,
      fromId: user?.id,
      fromType: userType,
      to: userType === 'client' ? 'Tensai' : clients.find(c => c.id === selectedClient)?.name,
      toId: userType === 'client' ? 'trainer-1' : selectedClient,
      toType: userType === 'client' ? 'trainer' : 'client',
      subject: getSubjectFromType(messageType),
      message: newMessage.trim(),
      rating: selectedRating || null,
      date: new Date().toISOString(),
      read: false,
      attachments: [],
      category: messageType,
      replyTo: replyingTo?.id || null
    }

    const success = trainerService.sendFeedbackMessage(newFeedbackMessage)
    
    if (success) {
      setShowSuccess('Mensaje enviado correctamente')
      setNewMessage('')
      setSelectedRating(0)
      setMessageType('general')
      setReplyingTo(null)
      setActiveTab('sent')
      loadFeedbackData()
      setTimeout(() => setShowSuccess(''), 3000)
    } else {
      setShowSuccess('Error al enviar el mensaje')
      setTimeout(() => setShowSuccess(''), 3000)
    }
  }

  const getSubjectFromType = (type) => {
    const subjects = {
      general: 'Mensaje General',
      progress: 'Actualización de Progreso',
      question: 'Consulta',
      concern: 'Inquietud',
      motivation: 'Mensaje de Motivación'
    }
    return subjects[type] || 'Mensaje'
  }

  const handleReply = (message) => {
    setReplyingTo(message)
    setNewMessage(`\n\n--- Respondiendo a: "${message.subject}" ---\n\"${message.message.substring(0, 100)}${message.message.length > 100 ? '...' : ''}\"\n\n`)
    setActiveTab('compose')
  }

  const messageTypes = [
    { value: 'general', label: 'General', icon: MessageCircle, color: 'text-blue-500' },
    { value: 'progress', label: 'Progreso', icon: TrendingUp, color: 'text-green-500' },
    { value: 'question', label: 'Pregunta', icon: '❓', color: 'text-yellow-500' },
    { value: 'concern', label: 'Inquietud', icon: AlertTriangle, color: 'text-red-500' },
    { value: 'motivation', label: 'Motivación', icon: Heart, color: 'text-pink-500' }
  ]

  const tabs = [
    { 
      id: 'received', 
      label: 'Recibidos', 
      count: feedbackData.filter(f => !f.read).length 
    },
    { 
      id: 'sent', 
      label: 'Enviados', 
      count: sentMessages.length 
    },
    { 
      id: 'compose', 
      label: 'Escribir', 
      count: null 
    }
  ]

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'progress': return <TrendingUp size={16} className="text-green-500" />
      case 'question': return <span className="text-yellow-500">❓</span>
      case 'motivation': return <Heart size={16} className="text-pink-500" />
      case 'concern': return <AlertTriangle size={16} className="text-red-500" />
      default: return <MessageCircle size={16} className="text-blue-500" />
    }
  }

  const getCategoryColor = (category) => {
    switch (category) {
      case 'progress': return 'border-green-500/20 bg-green-500/5'
      case 'question': return 'border-yellow-500/20 bg-yellow-500/5'
      case 'motivation': return 'border-pink-500/20 bg-pink-500/5'
      case 'concern': return 'border-red-500/20 bg-red-500/5'
      default: return 'border-blue-500/20 bg-blue-500/5'
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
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
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">
          Sistema de Feedback
        </h2>
        <p className="text-dark-400">
          Comunicación directa y efectiva con tu {userType === 'client' ? 'entrenador' : 'cliente'}
        </p>
      </div>

      {/* Tabs */}
      <div className="card p-6 mb-6">
        <div className="flex space-x-1 bg-dark-700/50 p-1 rounded-xl">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all flex-1 justify-center ${
                activeTab === tab.id
                  ? 'bg-primary-500 text-white'
                  : 'text-dark-300 hover:text-white hover:bg-dark-600'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== null && tab.count > 0 && (
                <span className="bg-white/20 text-xs px-2 py-1 rounded-full">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* Received Messages */}
        {activeTab === 'received' && (
          <motion.div
            key="received"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {feedbackData.length === 0 ? (
              <div className="card p-8 text-center">
                <MessageCircle className="mx-auto mb-4 text-dark-500" size={48} />
                <h3 className="text-lg font-medium text-white mb-2">
                  No hay mensajes
                </h3>
                <p className="text-dark-400">
                  Aún no has recibido ningún feedback. ¡Mantente activo y llegará pronto!
                </p>
              </div>
            ) : (
              feedbackData.map((feedback) => (
                <motion.div
                  key={feedback.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`card p-6 border-l-4 ${getCategoryColor(feedback.category)} ${
                    !feedback.read ? 'ring-2 ring-primary-500/20' : ''
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center">
                        {getCategoryIcon(feedback.category)}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
                          <span>{feedback.subject}</span>
                          {!feedback.read && (
                            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                          )}
                        </h3>
                        <p className="text-sm text-dark-400">
                          De: {feedback.from} • {formatTimeAgo(new Date(feedback.date))}
                        </p>
                        {feedback.replyTo && (
                          <p className="text-xs text-primary-400">
                            📎 Respuesta a mensaje anterior
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {feedback.rating && (
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={16}
                              className={i < feedback.rating ? 'text-yellow-500 fill-current' : 'text-dark-500'}
                            />
                          ))}
                        </div>
                      )}
                      {!feedback.read && (
                        <button
                          onClick={() => markMessageAsRead(feedback.id)}
                          className="btn-ghost p-1"
                          title="Marcar como leído"
                        >
                          <Eye size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-dark-300 leading-relaxed mb-4 whitespace-pre-line">
                    {feedback.message}
                  </p>

                  {feedback.attachments && feedback.attachments.length > 0 && (
                    <div className="flex items-center space-x-2 mb-4">
                      <span className="text-sm text-dark-400">Adjuntos:</span>
                      {feedback.attachments.map((attachment, index) => (
                        <span
                          key={index}
                          className="text-xs bg-dark-700 text-primary-500 px-2 py-1 rounded cursor-pointer hover:bg-dark-600"
                        >
                          {attachment}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => handleReply(feedback)}
                        className="btn-ghost flex items-center space-x-1"
                      >
                        <Reply size={14} />
                        <span>Responder</span>
                      </button>
                      <button className="btn-ghost flex items-center space-x-1">
                        <ThumbsUp size={14} />
                        <span>Útil</span>
                      </button>
                    </div>
                    
                    <span className="text-xs text-dark-500 capitalize">
                      {feedback.category}
                    </span>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )}

        {/* Sent Messages */}
        {activeTab === 'sent' && (
          <motion.div
            key="sent"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {sentMessages.length === 0 ? (
              <div className="card p-8 text-center">
                <Send className="mx-auto mb-4 text-dark-500" size={48} />
                <h3 className="text-lg font-medium text-white mb-2">
                  No hay mensajes enviados
                </h3>
                <p className="text-dark-400 mb-4">
                  Aún no has enviado ningún mensaje. ¡Comienza la conversación!
                </p>
                <button
                  onClick={() => setActiveTab('compose')}
                  className="btn-primary"
                >
                  Escribir mensaje
                </button>
              </div>
            ) : (
              sentMessages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`card p-6 border-l-4 ${getCategoryColor(message.category)}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center">
                        {getCategoryIcon(message.category)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {message.subject}
                        </h3>
                        <p className="text-sm text-dark-400">
                          Para: {message.to} • {formatTimeAgo(new Date(message.date))}
                        </p>
                        <p className="text-xs text-dark-500">
                          Estado: {message.read ? 'Leído' : 'Enviado'}
                        </p>
                      </div>
                    </div>
                    
                    {message.rating && (
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={i < message.rating ? 'text-yellow-500 fill-current' : 'text-dark-500'}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <p className="text-dark-300 leading-relaxed mb-4 whitespace-pre-line">
                    {message.message}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-dark-500 capitalize">
                      {message.category}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      message.read 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {message.read ? '✓ Leído' : '○ Enviado'}
                    </span>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )}

        {/* Compose Message */}
        {activeTab === 'compose' && (
          <motion.div
            key="compose"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="card p-6"
          >
            <h3 className="text-xl font-semibold text-white mb-6">
              {replyingTo ? 'Responder Mensaje' : 'Nuevo Mensaje'}
            </h3>

            <div className="space-y-6">
              {/* Client Selection (for trainers) */}
              {userType === 'trainer' && (
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-2">
                    Enviar a cliente
                  </label>
                  <select
                    value={selectedClient}
                    onChange={(e) => setSelectedClient(e.target.value)}
                    className="input-primary"
                  >
                    <option value="">Seleccionar cliente...</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Reply Information */}
              {replyingTo && (
                <div className="bg-dark-700/30 border border-dark-600 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-primary-400 mb-2">
                    Respondiendo a:
                  </h4>
                  <div className="text-sm text-dark-300">
                    <div className="font-medium">{replyingTo.subject}</div>
                    <div className="text-dark-400">De: {replyingTo.from}</div>
                    <div className="text-dark-500 text-xs mt-1">
                      {replyingTo.message.substring(0, 100)}...
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setReplyingTo(null)
                      setNewMessage('')
                    }}
                    className="text-xs text-red-400 hover:text-red-300 mt-2"
                  >
                    Cancelar respuesta
                  </button>
                </div>
              )}

              {/* Message Type */}
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-3">
                  Tipo de mensaje
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {messageTypes.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setMessageType(type.value)}
                      className={`p-3 rounded-xl text-center transition-all ${
                        messageType === type.value
                          ? 'bg-primary-500/20 border border-primary-500/40 text-primary-500'
                          : 'bg-dark-700/50 border border-dark-600 text-white hover:bg-dark-700'
                      }`}
                    >
                      <div className={`text-lg mb-1 ${type.color}`}>
                        {typeof type.icon === 'string' ? type.icon : <type.icon size={20} className="mx-auto" />}
                      </div>
                      <div className="text-xs">{type.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Content */}
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Mensaje
                </label>
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  rows={8}
                  className="input-primary resize-none"
                  placeholder="Escribe tu mensaje aquí..."
                  maxLength={1000}
                />
                <div className="text-xs text-dark-400 mt-1">
                  {newMessage.length}/1000 caracteres
                </div>
              </div>

              {/* Rating (for progress/feedback) */}
              {(messageType === 'progress' || messageType === 'general') && userType === 'trainer' && (
                <div>
                  <label className="block text-sm font-medium text-dark-300 mb-3">
                    Calificación del progreso (opcional)
                  </label>
                  <div className="flex items-center space-x-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => setSelectedRating(rating)}
                        className="transition-colors"
                      >
                        <Star
                          size={24}
                          className={rating <= selectedRating ? 'text-yellow-500 fill-current' : 'text-dark-500'}
                        />
                      </button>
                    ))}
                    {selectedRating > 0 && (
                      <button
                        onClick={() => setSelectedRating(0)}
                        className="text-xs text-dark-400 hover:text-white ml-2"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-dark-700">
                <div className="flex items-center space-x-4">
                  <button className="btn-ghost flex items-center space-x-2">
                    <Plus size={16} />
                    <span>Adjuntar</span>
                  </button>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => {
                      setNewMessage('')
                      setSelectedRating(0)
                      setMessageType('general')
                      setReplyingTo(null)
                    }}
                    className="btn-secondary"
                  >
                    Limpiar
                  </button>
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || (userType === 'trainer' && !selectedClient)}
                    className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send size={16} />
                    <span>Enviar</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
} 