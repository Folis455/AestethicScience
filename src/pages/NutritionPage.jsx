import React, { useState, useEffect } from 'react'
import { 
  Apple, 
  Droplets, 
  TrendingUp, 
  Plus,
  Coffee,
  Clock,
  Beef,
  Sandwich,
  Cookie,
  Search,
  X,
  CheckCircle
} from 'lucide-react'
import { nutritionService, dailyTrackingService } from '../utils/storage'

export default function NutritionPage() {
  // Estados principales
  const [todayNutrition, setTodayNutrition] = useState({
    meals: { desayuno: [], almuerzo: [], snack: [], cena: [] },
    water: 0
  })
  const [todayMacros, setTodayMacros] = useState({
    calories: 0, protein: 0, carbs: 0, fat: 0, water: 0
  })
  
  // Estados del modal
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedMeal, setSelectedMeal] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showSuccess, setShowSuccess] = useState('')

  // Objetivos diarios (podrían venir del perfil del usuario)
  const dailyGoals = {
    calories: 2000,
    protein: 150,
    carbs: 250,
    fat: 67,
    water: 2500
  }

  // Base de datos de alimentos expandida
  const foodDatabase = [
    { id: 1, name: 'Pollo a la plancha', calories: 165, protein: 31, carbs: 0, fat: 4, per: '100g' },
    { id: 2, name: 'Arroz blanco', calories: 130, protein: 3, carbs: 28, fat: 0, per: '100g' },
    { id: 3, name: 'Banana', calories: 89, protein: 1, carbs: 23, fat: 0, per: '1 unidad' },
    { id: 4, name: 'Avena', calories: 389, protein: 17, carbs: 66, fat: 7, per: '100g' },
    { id: 5, name: 'Huevos', calories: 155, protein: 13, carbs: 1, fat: 11, per: '2 unidades' },
    { id: 6, name: 'Salmón', calories: 208, protein: 22, carbs: 0, fat: 13, per: '100g' },
    { id: 7, name: 'Brócoli', calories: 34, protein: 3, carbs: 7, fat: 0, per: '100g' },
    { id: 8, name: 'Almendras', calories: 579, protein: 21, carbs: 22, fat: 50, per: '100g' },
    { id: 9, name: 'Yogur griego', calories: 59, protein: 10, carbs: 4, fat: 0, per: '100g' },
    { id: 10, name: 'Batata', calories: 86, protein: 2, carbs: 20, fat: 0, per: '100g' },
    { id: 11, name: 'Atún enlatado', calories: 132, protein: 28, carbs: 0, fat: 1, per: '100g' },
    { id: 12, name: 'Pan integral', calories: 247, protein: 13, carbs: 41, fat: 4, per: '100g' },
    { id: 13, name: 'Aceite de oliva', calories: 884, protein: 0, carbs: 0, fat: 100, per: '100ml' },
    { id: 14, name: 'Leche descremada', calories: 42, protein: 3, carbs: 5, fat: 0, per: '100ml' },
    { id: 15, name: 'Quinoa', calories: 368, protein: 14, carbs: 64, fat: 6, per: '100g' }
  ]

  // Cargar datos al montar
  useEffect(() => {
    loadNutritionData()
  }, [])

  const loadNutritionData = () => {
    // Cargar datos de nutrición del día
    const nutritionData = nutritionService.getTodayNutrition()
    setTodayNutrition(nutritionData)
    
    // Cargar macros calculados
    const macros = nutritionService.getTodayMacros()
    setTodayMacros(macros)
  }

  const openAddModal = (meal) => {
    setSelectedMeal(meal)
    setShowAddModal(true)
    setSearchTerm('')
  }

  const addFoodToMeal = (food) => {
    // Agregar comida a la comida seleccionada
    const success = nutritionService.addFoodToMeal(selectedMeal, food)
    
    if (success) {
      // Recargar datos
      loadNutritionData()
      
      // Actualizar tracking diario si es necesario
      const newMacros = nutritionService.getTodayMacros()
      if (newMacros.calories >= dailyGoals.calories * 0.8) {
        dailyTrackingService.saveTodayTracking({ dietAdherence: 'excellent' })
      }
      
      setShowSuccess(`${food.name} agregado a ${selectedMeal}`)
      setTimeout(() => setShowSuccess(''), 3000)
      
      setShowAddModal(false)
    }
  }

  const updateWater = (amount) => {
    const newAmount = Math.max(0, Math.min(5000, amount))
    nutritionService.updateWaterIntake(newAmount)
    
    // Actualizar tracking diario
    dailyTrackingService.saveTodayTracking({ waterIntake: newAmount })
    
    // Recargar datos
    loadNutritionData()
    
    setShowSuccess(`Consumo de agua actualizado: ${newAmount}ml`)
    setTimeout(() => setShowSuccess(''), 3000)
  }

  const calculatePercentage = (current, goal) => {
    return Math.min(100, Math.round((current / goal) * 100))
  }

  const getProgressColor = (percentage, macroType) => {
    const baseColors = {
      calories: {
        full: 'bg-green-500',
        high: 'bg-green-400',
        medium: 'bg-yellow-400',
        low: 'bg-red-400'
      },
      protein: {
        full: 'bg-blue-500',
        high: 'bg-blue-400',
        medium: 'bg-blue-300',
        low: 'bg-blue-200'
      },
      carbs: {
        full: 'bg-purple-500',
        high: 'bg-purple-400',
        medium: 'bg-purple-300',
        low: 'bg-purple-200'
      },
      fat: {
        full: 'bg-orange-500',
        high: 'bg-orange-400',
        medium: 'bg-orange-300',
        low: 'bg-orange-200'
      },
      water: {
        full: 'bg-cyan-500',
        high: 'bg-cyan-400',
        medium: 'bg-cyan-300',
        low: 'bg-cyan-200'
      }
    }

    const colors = baseColors[macroType] || baseColors.calories

    if (percentage >= 100) return colors.full
    if (percentage >= 80) return colors.high
    if (percentage >= 60) return colors.medium
    return colors.low
  }

  const getMealIcon = (meal) => {
    const icons = {
      desayuno: Coffee,
      almuerzo: Beef,
      snack: Cookie,
      cena: Sandwich
    }
    return icons[meal] || Coffee
  }

  const getMealGoal = (meal) => {
    const goals = {
      desayuno: Math.round(dailyGoals.calories * 0.25), // 25%
      almuerzo: Math.round(dailyGoals.calories * 0.35),  // 35%
      snack: Math.round(dailyGoals.calories * 0.15),     // 15%
      cena: Math.round(dailyGoals.calories * 0.25)       // 25%
    }
    return goals[meal] || 400
  }

  const getMealCalories = (meal) => {
    return todayNutrition.meals[meal]?.reduce((total, food) => total + (food.calories || 0), 0) || 0
  }

  const filteredFoods = foodDatabase.filter(food =>
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-dark-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Notificación de éxito */}
        {showSuccess && (
          <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle size={20} />
              <span>{showSuccess}</span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Apple className="w-8 h-8 text-primary-500" />
          <h1 className="text-3xl font-bold text-white">
            Nutrición
          </h1>
        </div>
        <p className="text-gray-300 mb-8">
          Rastrea tus macros y mantén una alimentación equilibrada
        </p>

        {/* Macros Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {/* Calorías */}
          <div className="card p-4">
            <h3 className="text-white font-bold text-lg">{todayMacros.calories}</h3>
            <p className="text-gray-300 text-sm">Calorías</p>
            <p className="text-xs text-gray-400">Objetivo: {dailyGoals.calories}</p>
            <div className="w-full bg-dark-700 rounded-full h-2 mt-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(calculatePercentage(todayMacros.calories, dailyGoals.calories), 'calories')}`}
                style={{ width: `${calculatePercentage(todayMacros.calories, dailyGoals.calories)}%` }}
              />
            </div>
            <p className="text-xs text-primary-500 mt-1">
              {calculatePercentage(todayMacros.calories, dailyGoals.calories)}% completado
            </p>
          </div>

          {/* Proteínas */}
          <div className="card p-4">
            <h3 className="text-white font-bold text-lg">{Math.round(todayMacros.protein)}g</h3>
            <p className="text-gray-300 text-sm">Proteínas</p>
            <p className="text-xs text-gray-400">Objetivo: {dailyGoals.protein}g</p>
            <div className="w-full bg-dark-700 rounded-full h-2 mt-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(calculatePercentage(todayMacros.protein, dailyGoals.protein), 'protein')}`}
                style={{ width: `${calculatePercentage(todayMacros.protein, dailyGoals.protein)}%` }}
              />
            </div>
            <p className="text-xs text-primary-500 mt-1">
              {calculatePercentage(todayMacros.protein, dailyGoals.protein)}% completado
            </p>
          </div>

          {/* Carbohidratos */}
          <div className="card p-4">
            <h3 className="text-white font-bold text-lg">{Math.round(todayMacros.carbs)}g</h3>
            <p className="text-gray-300 text-sm">Carbohidratos</p>
            <p className="text-xs text-gray-400">Objetivo: {dailyGoals.carbs}g</p>
            <div className="w-full bg-dark-700 rounded-full h-2 mt-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(calculatePercentage(todayMacros.carbs, dailyGoals.carbs), 'carbs')}`}
                style={{ width: `${calculatePercentage(todayMacros.carbs, dailyGoals.carbs)}%` }}
              />
            </div>
            <p className="text-xs text-primary-500 mt-1">
              {calculatePercentage(todayMacros.carbs, dailyGoals.carbs)}% completado
            </p>
          </div>

          {/* Grasas */}
          <div className="card p-4">
            <h3 className="text-white font-bold text-lg">{Math.round(todayMacros.fat)}g</h3>
            <p className="text-gray-300 text-sm">Grasas</p>
            <p className="text-xs text-gray-400">Objetivo: {dailyGoals.fat}g</p>
            <div className="w-full bg-dark-700 rounded-full h-2 mt-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(calculatePercentage(todayMacros.fat, dailyGoals.fat), 'fat')}`}
                style={{ width: `${calculatePercentage(todayMacros.fat, dailyGoals.fat)}%` }}
              />
            </div>
            <p className="text-xs text-primary-500 mt-1">
              {calculatePercentage(todayMacros.fat, dailyGoals.fat)}% completado
            </p>
          </div>

          {/* Agua */}
          <div className="card p-4">
            <h3 className="text-white font-bold text-lg">{todayMacros.water}ml</h3>
            <p className="text-gray-300 text-sm">Agua</p>
            <p className="text-xs text-gray-400">Objetivo: {dailyGoals.water}ml</p>
            <div className="w-full bg-dark-700 rounded-full h-2 mt-2">
              <div 
                className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(calculatePercentage(todayMacros.water, dailyGoals.water), 'water')}`}
                style={{ width: `${calculatePercentage(todayMacros.water, dailyGoals.water)}%` }}
              />
            </div>
            <div className="flex space-x-1 mt-2">
              <button
                onClick={() => updateWater(todayMacros.water + 250)}
                className="btn-ghost text-xs px-2 py-1 text-blue-400 hover:text-blue-300"
              >
                +250ml
              </button>
              <button
                onClick={() => updateWater(todayMacros.water - 250)}
                className="btn-ghost text-xs px-2 py-1 text-blue-400 hover:text-blue-300"
              >
                -250ml
              </button>
            </div>
          </div>
        </div>

        {/* Comidas del día */}
        <div className="space-y-6">
          {Object.entries(todayNutrition.meals).map(([mealType, foods]) => {
            const MealIcon = getMealIcon(mealType)
            const mealGoal = getMealGoal(mealType)
            const mealCalories = getMealCalories(mealType)

            return (
              <div key={mealType} className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <MealIcon className="w-6 h-6 text-primary-500" />
                    <div>
                      <h3 className="text-white font-bold text-lg capitalize">
                        {mealType}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {mealCalories} / {mealGoal} calorías
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => openAddModal(mealType)}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar</span>
                  </button>
                </div>

                {/* Progreso de la comida */}
                <div className="w-full bg-dark-700 rounded-full h-2 mb-4">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(calculatePercentage(mealCalories, mealGoal), 'calories')}`}
                    style={{ width: `${calculatePercentage(mealCalories, mealGoal)}%` }}
                  />
                </div>

                {/* Lista de alimentos */}
                {foods.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-gray-400">No hay alimentos registrados</p>
                    <p className="text-gray-500 text-sm">Toca "Agregar" para registrar comida</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {foods.map((food, index) => (
                      <div key={`${food.id}-${index}`} className="flex items-center justify-between p-3 bg-dark-700/30 rounded-lg">
                        <div>
                          <h4 className="text-white font-medium">{food.name}</h4>
                          <p className="text-gray-400 text-sm">{food.per}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-bold">{food.calories} cal</p>
                          <p className="text-gray-400 text-xs">
                            P: {food.protein}g • C: {food.carbs}g • G: {food.fat}g
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Modal para agregar comida */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-dark-800 rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white capitalize">
                  Agregar a {selectedMeal}
                </h3>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Buscador */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar alimentos..."
                  className="input-primary pl-10 w-full"
                />
              </div>

              {/* Lista de alimentos */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredFoods.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => addFoodToMeal(food)}
                    className="w-full text-left p-4 bg-dark-700/30 rounded-lg hover:bg-dark-700 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-white font-medium">{food.name}</h4>
                        <p className="text-gray-400 text-sm">{food.per}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-bold">{food.calories} cal</p>
                        <p className="text-gray-400 text-xs">
                          P: {food.protein}g • C: {food.carbs}g • G: {food.fat}g
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {filteredFoods.length === 0 && (
                <div className="text-center py-8">
                  <Search className="mx-auto mb-4 text-gray-500" size={48} />
                  <p className="text-gray-400">No se encontraron alimentos</p>
                  <p className="text-gray-500 text-sm">Intenta con otros términos de búsqueda</p>
                </div>
              )}

              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 