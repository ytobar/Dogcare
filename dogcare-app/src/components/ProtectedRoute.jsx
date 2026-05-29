// src/components/ProtectedRoute.jsx
import React, { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import api from '../utils/api'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null) // null = cargando, true/false = resultado
  const [userRole, setUserRole] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const verifyAuth = async () => {
      // Verificar si hay token
      if (!api.isAuthenticated()) {
        setIsAuthenticated(false)
        return
      }

      // Obtener usuario del localStorage
      const user = api.getCurrentUser()
      const role = api.getCurrentRole()

      if (user) {
        setUserRole(role)
        setIsAuthenticated(true)
        return
      }

      // Si no hay usuario en localStorage pero sí token, intentar obtenerlo del backend
      try {
        const response = await api.get('/auth/verify')
        if (response.success && response.user) {
          // Guardar usuario actualizado
          localStorage.setItem('dogcare_user', JSON.stringify(response.user))
          localStorage.setItem('dogcare_user_role', response.user.role || response.user.rol)
          setUserRole(response.user.role || response.user.rol)
          setIsAuthenticated(true)
        } else {
          // Token inválido
          api.logout()
          setIsAuthenticated(false)
        }
      } catch (error) {
        console.error('Error verificando autenticación:', error)
        api.logout()
        setIsAuthenticated(false)
        setError(error.message)
      }
    }

    verifyAuth()
  }, [])

  // Mostrar pantalla de carga mientras se verifica
  if (isAuthenticated === null) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8F9FA'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            margin: '0 auto 20px',
            border: '3px solid #F3F3F3',
            borderTop: '3px solid #EC5B13',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{ color: '#666', fontSize: '14px' }}>Verificando acceso...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    )
  }

  // Si no está autenticado, redirigir al login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Si se especifican roles permitidos y el usuario no tiene uno válido
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    // Redirigir al dashboard según su rol
    const redirectMap = {
      cliente: '/cliente/dashboard',
      veterinario: '/veterinario/dashboard',
      cuidador: '/cuidador/dashboard',
      admin: '/admin/dashboard',
      administrador: '/admin/dashboard'
    }
    return <Navigate to={redirectMap[userRole] || '/'} replace />
  }

  // Si todo está bien, mostrar el contenido
  return children
}

export default ProtectedRoute