import { format, isToday, isYesterday, differenceInDays } from 'date-fns'
import { es } from 'date-fns/locale'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Función para combinar clases de Tailwind
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Formateo de fechas
export function formatDate(date, formatStr = 'PPP') {
  if (!date) return ''
  
  const dateObj = typeof date === 'string' ? new Date(date) : date
  
  if (isToday(dateObj)) {
    return 'Hoy'
  }
  
  if (isYesterday(dateObj)) {
    return 'Ayer'
  }
  
  const daysDiff = differenceInDays(new Date(), dateObj)
  if (daysDiff < 7) {
    return format(dateObj, 'EEEE', { locale: es })
  }
  
  return format(dateObj, formatStr, { locale: es })
}

// Formateo de tiempo relativo
export function formatTimeAgo(date) {
  if (!date) return ''
  
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffInMinutes = Math.floor((now - dateObj) / (1000 * 60))
  
  if (diffInMinutes < 1) return 'Ahora'
  if (diffInMinutes < 60) return `Hace ${diffInMinutes}m`
  
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) return `Hace ${diffInHours}h`
  
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 7) return `Hace ${diffInDays}d`
  
  return formatDate(dateObj, 'dd/MM/yyyy')
}

// Validación de email
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Generación de IDs únicos
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Truncar texto
export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '...'
}

// Formateo de números
export function formatNumber(num, decimals = 0) {
  if (typeof num !== 'number') return '0'
  return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// Calcular porcentaje
export function calculatePercentage(value, total) {
  if (!total || total === 0) return 0
  return Math.round((value / total) * 100)
}

// Obtener iniciales del nombre
export function getInitials(name) {
  if (!name) return 'AS'
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// Generar color aleatorio para avatares
export function getRandomColor() {
  const colors = [
    '#f59e0b', '#d97706', '#b45309', '#92400e',
    '#10b981', '#059669', '#047857', '#065f46',
    '#3b82f6', '#2563eb', '#1d4ed8', '#1e40af',
    '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6',
    '#ef4444', '#dc2626', '#b91c1c', '#991b1b'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

// Debounce function
export function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Throttle function
export function throttle(func, limit) {
  let inThrottle
  return function() {
    const args = arguments
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Scroll suave a elemento
export function scrollToElement(elementId, offset = 0) {
  const element = document.getElementById(elementId)
  if (element) {
    const y = element.getBoundingClientRect().top + window.pageYOffset - offset
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}

// Copiar al portapapeles
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    // Fallback para navegadores antiguos
    const textArea = document.createElement('textarea')
    textArea.value = text
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()
    try {
      document.execCommand('copy')
      return true
    } catch (err) {
      return false
    } finally {
      document.body.removeChild(textArea)
    }
  }
}

// Calcular IMC
export function calculateBMI(weight, height) {
  if (!weight || !height) return 0
  const heightInM = height / 100
  return weight / (heightInM * heightInM)
}

// Categoría de IMC
export function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Bajo peso', color: 'text-blue-500' }
  if (bmi < 25) return { label: 'Normal', color: 'text-green-500' }
  if (bmi < 30) return { label: 'Sobrepeso', color: 'text-yellow-500' }
  return { label: 'Obesidad', color: 'text-red-500' }
}

// Formatear duración de entrenamiento
export function formatWorkoutDuration(minutes) {
  if (minutes < 60) return `${minutes}min`
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}min` : `${hours}h`
}

// Generar colores para gráficos
export function generateChartColors(count) {
  const baseColors = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#06b6d4', '#84cc16']
  const colors = []
  
  for (let i = 0; i < count; i++) {
    colors.push(baseColors[i % baseColors.length])
  }
  
  return colors
} 