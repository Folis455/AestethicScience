// Configuración de la aplicación
export const APP_CONFIG = {
  name: 'Aesthetic Science',
  version: '1.0.0',
  author: 'Tensai',
  description: 'Plataforma premium de entrenamiento personalizado',
}

// Tipos de usuario
export const USER_TYPES = {
  CLIENT: 'client',
  TRAINER: 'trainer',
}

// Estados de ánimo
export const MOOD_OPTIONS = [
  { value: 'excellent', label: 'Excelente', emoji: '😊', color: 'text-green-500' },
  { value: 'good', label: 'Bien', emoji: '🙂', color: 'text-blue-500' },
  { value: 'neutral', label: 'Normal', emoji: '😐', color: 'text-yellow-500' },
  { value: 'tired', label: 'Cansado', emoji: '😴', color: 'text-orange-500' },
  { value: 'bad', label: 'Mal', emoji: '😔', color: 'text-red-500' },
]

// Calidad del sueño
export const SLEEP_QUALITY = [
  { value: 'excellent', label: 'Excelente', hours: '8+' },
  { value: 'good', label: 'Buena', hours: '7-8' },
  { value: 'fair', label: 'Regular', hours: '6-7' },
  { value: 'poor', label: 'Mala', hours: '5-6' },
  { value: 'terrible', label: 'Terrible', hours: '<5' },
]

// Adherencia a la dieta
export const DIET_ADHERENCE = [
  { value: 100, label: '100% - Perfecto', color: 'text-green-500' },
  { value: 90, label: '90% - Excelente', color: 'text-green-400' },
  { value: 80, label: '80% - Muy bien', color: 'text-blue-500' },
  { value: 70, label: '70% - Bien', color: 'text-yellow-500' },
  { value: 60, label: '60% - Regular', color: 'text-orange-500' },
  { value: 50, label: '50% - Malo', color: 'text-red-500' },
]

// Grupos musculares
export const MUSCLE_GROUPS = {
  CHEST: 'chest',
  BACK: 'back',
  SHOULDERS: 'shoulders',
  BICEPS: 'biceps',
  TRICEPS: 'triceps',
  LEGS: 'legs',
  GLUTES: 'glutes',
  ABS: 'abs',
  CARDIO: 'cardio',
}

// Ejercicios por grupo muscular
export const EXERCISES_BY_MUSCLE = {
  [MUSCLE_GROUPS.CHEST]: [
    'Press banca plano',
    'Press banca inclinado',
    'Fondos en paralelas',
    'Press con mancuernas',
    'Aperturas con mancuernas',
    'Pullover',
    'Press banca declinado',
    'Flexiones',
  ],
  [MUSCLE_GROUPS.BACK]: [
    'Dominadas',
    'Remo con barra',
    'Remo con mancuerna',
    'Jalón al pecho',
    'Peso muerto',
    'Remo en polea baja',
    'Pullover en polea',
    'Hiperextensiones',
  ],
  [MUSCLE_GROUPS.SHOULDERS]: [
    'Press militar',
    'Press con mancuernas',
    'Elevaciones laterales',
    'Elevaciones frontales',
    'Pájaros',
    'Upright row',
    'Press Arnold',
    'Face pulls',
  ],
  [MUSCLE_GROUPS.BICEPS]: [
    'Curl con barra',
    'Curl con mancuernas',
    'Curl martillo',
    'Curl concentrado',
    'Curl en polea',
    'Curl predicador',
    'Curl 21s',
  ],
  [MUSCLE_GROUPS.TRICEPS]: [
    'Press francés',
    'Fondos en banco',
    'Extensiones en polea',
    'Press cerrado',
    'Patadas de tríceps',
    'Extensiones overhead',
  ],
  [MUSCLE_GROUPS.LEGS]: [
    'Sentadillas',
    'Prensa de piernas',
    'Extensiones de cuádriceps',
    'Curl femoral',
    'Peso muerto rumano',
    'Zancadas',
    'Sentadilla búlgara',
  ],
  [MUSCLE_GROUPS.GLUTES]: [
    'Hip thrust',
    'Sentadilla sumo',
    'Peso muerto rumano',
    'Patadas de glúteo',
    'Puente de glúteo',
    'Caminata lateral',
  ],
  [MUSCLE_GROUPS.ABS]: [
    'Crunches',
    'Plancha',
    'Bicicleta',
    'Elevación de piernas',
    'Russian twist',
    'Mountain climbers',
    'Dead bug',
  ],
  [MUSCLE_GROUPS.CARDIO]: [
    'Caminata',
    'Trote',
    'Bicicleta estática',
    'Elíptica',
    'Remo',
    'HIIT',
    'Natación',
    'Escaladora',
  ],
}

// Frecuencias de entrenamiento
export const TRAINING_FREQUENCIES = [
  { value: 3, label: '3 días por semana' },
  { value: 4, label: '4 días por semana' },
  { value: 5, label: '5 días por semana' },
  { value: 6, label: '6 días por semana' },
]

// Niveles de experiencia
export const EXPERIENCE_LEVELS = [
  { value: 'beginner', label: 'Principiante (0-6 meses)' },
  { value: 'intermediate', label: 'Intermedio (6-24 meses)' },
  { value: 'advanced', label: 'Avanzado (2+ años)' },
]

// Objetivos de entrenamiento
export const TRAINING_GOALS = [
  { value: 'muscle_gain', label: 'Ganancia muscular' },
  { value: 'fat_loss', label: 'Pérdida de grasa' },
  { value: 'strength', label: 'Fuerza' },
  { value: 'endurance', label: 'Resistencia' },
  { value: 'recomposition', label: 'Recomposición corporal' },
]

// Colores para gráficos
export const CHART_COLORS = {
  primary: '#f59e0b',
  secondary: '#d97706',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
}

// Configuración de localStorage
export const STORAGE_KEYS = {
  USER: 'aesthetic-user',
  WORKOUTS: 'aesthetic-workouts',
  PROGRESS: 'aesthetic-progress',
  SETTINGS: 'aesthetic-settings',
} 