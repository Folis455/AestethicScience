import React, { createContext, useContext, useReducer, useEffect } from 'react'

// Estado inicial
const initialState = {
  user: null,
  isAuthenticated: false,
  userType: null, // 'client' | 'trainer'
  loading: true,
  clients: [], // Para entrenadores
}

// Tipos de acciones
const authActions = {
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  SET_LOADING: 'SET_LOADING',
  UPDATE_USER: 'UPDATE_USER',
  SET_CLIENTS: 'SET_CLIENTS',
}

// Reducer
function authReducer(state, action) {
  switch (action.type) {
    case authActions.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        userType: action.payload.userType,
        isAuthenticated: true,
        loading: false,
      }
    case authActions.LOGOUT:
      localStorage.removeItem('tensai_user_session')
      return {
        ...state,
        user: null,
        userType: null,
        isAuthenticated: false,
        clients: [],
        loading: false,
      }
    case authActions.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
      }
    case authActions.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      }
    case authActions.SET_CLIENTS:
      return {
        ...state,
        clients: action.payload,
      }
    default:
      return state
  }
}

// Context
const AuthContext = createContext()

// Provider
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Cargar usuario desde localStorage al inicio
  useEffect(() => {
    const savedUser = localStorage.getItem('tensai_user_session')
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        dispatch({
          type: authActions.LOGIN_SUCCESS,
          payload: userData,
        })
      } catch (error) {
        console.error('Error parsing saved user:', error)
        dispatch({ type: authActions.SET_LOADING, payload: false })
      }
    } else {
      dispatch({ type: authActions.SET_LOADING, payload: false })
    }
  }, [])

  // Funciones de autenticación
  const login = async (email, password, userType) => {
    dispatch({ type: authActions.SET_LOADING, payload: true })
    
    try {
      // Simulación de login - en producción esto sería una API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockUser = {
        id: userType === 'trainer' ? 'trainer-1' : `client-${Date.now()}`,
        email,
        name: userType === 'trainer' ? 'Tensai' : email.split('@')[0],
        avatar: `https://ui-avatars.com/api/?name=${email.split('@')[0]}&background=f59e0b&color=111827`,
        userType,
        createdAt: new Date().toISOString(),
        ...(userType === 'trainer' && {
          specialization: 'Entrenamiento Estético',
          experience: '10+ años',
          clients: [],
        }),
        ...(userType === 'client' && {
          trainer: 'Tensai',
          joinDate: new Date().toISOString(),
          currentPlan: 'Premium',
        }),
      }

      const userData = { user: mockUser, userType }
      localStorage.setItem('tensai_user_session', JSON.stringify(userData))
      
      dispatch({
        type: authActions.LOGIN_SUCCESS,
        payload: userData,
      })

      return { success: true, user: mockUser }
    } catch (error) {
      dispatch({ type: authActions.SET_LOADING, payload: false })
      return { success: false, error: error.message }
    }
  }

  const register = async (userData, userType) => {
    dispatch({ type: authActions.SET_LOADING, payload: true })
    
    try {
      // Simulación de registro
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const newUser = {
        id: userType === 'trainer' ? 'trainer-1' : `client-${Date.now()}`,
        ...userData,
        userType,
        avatar: `https://ui-avatars.com/api/?name=${userData.name}&background=f59e0b&color=111827`,
        createdAt: new Date().toISOString(),
        ...(userType === 'client' && {
          trainer: 'Tensai',
          joinDate: new Date().toISOString(),
          currentPlan: 'Premium',
        }),
      }

      const authData = { user: newUser, userType }
      localStorage.setItem('tensai_user_session', JSON.stringify(authData))
      
      dispatch({
        type: authActions.LOGIN_SUCCESS,
        payload: authData,
      })

      return { success: true, user: newUser }
    } catch (error) {
      dispatch({ type: authActions.SET_LOADING, payload: false })
      return { success: false, error: error.message }
    }
  }

  const logout = () => {
    dispatch({ type: authActions.LOGOUT })
  }

  const updateUser = (updatedData) => {
    const updatedUser = { ...state.user, ...updatedData }
    const userData = { user: updatedUser, userType: state.userType }
    localStorage.setItem('tensai_user_session', JSON.stringify(userData))
    dispatch({ type: authActions.UPDATE_USER, payload: updatedData })
  }

  const value = {
    ...state,
    login,
    register,
    logout,
    updateUser,
    dispatch,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook personalizado
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
} 