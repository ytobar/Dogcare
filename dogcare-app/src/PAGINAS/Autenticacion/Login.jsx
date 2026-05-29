// src/PAGINAS/Autenticacion/Login.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const Login = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showAdminLogin, setShowAdminLogin] = useState(false)

  // Obtener ruta de redirección según el rol
  const getRedirectPath = (rol) => {
    const paths = {
      'cliente': '/cliente/dashboard',
      'veterinario': '/veterinario/dashboard',
      'cuidador': '/cuidador/dashboard',
      'admin': '/admin/dashboard',
      'administrador': '/admin/dashboard'
    }
    return paths[rol] || '/'
  }

  // Handle submit usando api.js
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      console.log('🔐 Enviando login al backend:', { email: formData.email })

      const response = await api.login(formData.email, formData.password)

      console.log('📡 Respuesta del backend:', response)

      if (response.success) {
        // ✅ Sincronizar perfil completo después del login
        const syncedUser = await api.syncPerfil()
        console.log('🔄 Perfil sincronizado:', syncedUser)

        // ✅ Disparar evento para actualizar el menú lateral
        window.dispatchEvent(new CustomEvent('userLoggedIn', { detail: syncedUser }))

        const user = api.getCurrentUser()
        const redirectPath = getRedirectPath(user?.rol || user?.role)
        navigate(redirectPath)
      } else {
        setError(response.error || 'Correo o contraseña incorrectos')
      }
    } catch (error) {
      console.error('❌ Error de conexión:', error)
      setError(error.message || 'Error al conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  // Login específico para administrador
  const handleAdminSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      console.log('🔐 Admin login:', { email: formData.email })

      const response = await api.login(formData.email, formData.password)

      console.log('📡 Respuesta:', response)

      if (response.success) {
        // ✅ Sincronizar perfil completo después del login
        const syncedUser = await api.syncPerfil()
        console.log('🔄 Perfil sincronizado (admin):', syncedUser)

        // ✅ Disparar evento para actualizar el menú lateral
        window.dispatchEvent(new CustomEvent('userLoggedIn', { detail: syncedUser }))

        const user = api.getCurrentUser()
        // Verificar que realmente sea admin
        if (user?.rol === 'admin' || user?.role === 'admin' || user?.rol === 'administrador') {
          navigate('/admin/dashboard')
        } else {
          setError('Acceso denegado. No tienes permisos de administrador.')
          api.logout() // Limpiar sesión
        }
      } else {
        setError(response.error || 'Credenciales incorrectas')
      }
    } catch (error) {
      console.error('❌ Error:', error)
      setError(error.message || 'Error al conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const handleSocialLogin = (provider) => {
    console.log(`Iniciando sesión con ${provider}...`)
    alert(`Redirigiendo a ${provider} para iniciar sesión...`)
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath fill='%23EC5B13' fill-opacity='0.05' d='M50,30 L60,40 L50,50 L40,40 L50,30 Z M70,50 L80,60 L70,70 L60,60 L70,50 Z M30,50 L40,60 L30,70 L20,60 L30,50 Z M50,70 L60,80 L50,90 L40,80 L50,70 Z'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'repeat',
      backgroundSize: '40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '32px',
        padding: '48px 40px',
        maxWidth: '480px',
        width: '90%',
        margin: '40px auto',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                backgroundColor: '#EC5B13',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span style={{ fontSize: '28px' }}>🐾</span>
              </div>
              <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#EC5B13' }}>
                DogCare
              </span>
            </div>
          </Link>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>
            Iniciar sesión
          </h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>
            ¡Bienvenido de nuevo! Cuida a tu mejor amigo.
          </p>
        </div>

        {/* Mensaje de error */}
        {error && (
          <div style={{
            background: '#FFEBEE',
            color: '#C62828',
            padding: '12px 16px',
            borderRadius: '12px',
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            ❌ {error}
          </div>
        )}

        {/* Botones de redes sociales */}
        <div style={{ marginBottom: '24px' }}>
          <button
            onClick={() => handleSocialLogin('Google')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              backgroundColor: '#FFFFFF',
              color: '#333333',
              padding: '12px',
              borderRadius: '40px',
              border: '1px solid #E0E0E0',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              marginBottom: '12px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#F8F9FA'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '20px', height: '20px' }} />
            Continuar con Google
          </button>

          <button
            onClick={() => handleSocialLogin('Facebook')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              backgroundColor: '#1877F2',
              color: '#FFFFFF',
              padding: '12px',
              borderRadius: '40px',
              border: 'none',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              marginBottom: '12px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#166FE5'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#1877F2'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
            </svg>
            Continuar con Facebook
          </button>

          <button
            onClick={() => handleSocialLogin('Apple')}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              backgroundColor: '#000000',
              color: '#FFFFFF',
              padding: '12px',
              borderRadius: '40px',
              border: 'none',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              marginBottom: '12px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#1C1C1E'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#000000'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.02.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
            </svg>
            Continuar con Apple
          </button>
        </div>

        {/* Separador */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: '24px',
          color: '#666666',
          fontSize: '14px'
        }}>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #E0E0E0' }} />
          <span style={{ margin: '0 16px' }}>o continúa con email</span>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #E0E0E0' }} />
        </div>

        {/* Formulario de email */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '8px'
            }}>
              Correo electrónico
            </label>
            <input
              type="email"
              placeholder="ejemplo@dogcare.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '12px',
                border: '1px solid #E0E0E0',
                fontSize: '16px',
                transition: 'border-color 0.3s ease'
              }}
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '8px'
            }}>
              Contraseña
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '12px',
                border: '1px solid #E0E0E0',
                fontSize: '16px'
              }}
              required
            />
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '32px'
          }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '14px', color: '#666666' }}>Recordar mi sesión</span>
            </label>
            <Link to="/recuperar" style={{ fontSize: '14px', color: '#EC5B13', textDecoration: 'none' }}>
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              backgroundColor: '#EC5B13',
              color: '#FFFFFF',
              padding: '14px',
              borderRadius: '40px',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.3s ease',
              marginBottom: '24px',
              opacity: loading ? 0.7 : 1
            }}
            onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#D44F0F')}
            onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#EC5B13')}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        {/* Enlace a registro */}
        <p style={{ textAlign: 'center', fontSize: '14px', color: '#666666' }}>
          ¿No tienes cuenta?{' '}
          <Link to="/register" style={{ color: '#EC5B13', textDecoration: 'none', fontWeight: '500' }}>
            Regístrate
          </Link>
        </p>

        {/* ========== ACCESO PARA ADMINISTRADOR ========== */}
        <div style={{
          marginTop: '32px',
          paddingTop: '24px',
          borderTop: '1px dashed #E0E0E0',
          textAlign: 'center'
        }}>
          <button
            type="button"
            onClick={() => setShowAdminLogin(!showAdminLogin)}
            style={{
              background: 'none',
              border: 'none',
              color: '#999999',
              fontSize: '12px',
              cursor: 'pointer',
              textDecoration: 'underline',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              opacity: 0.7,
              transition: 'opacity 0.3s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '0.7'}
          >
            <span>🔒</span> Acceso Administrador
          </button>

          {showAdminLogin && (
            <div style={{
              marginTop: '16px',
              padding: '16px',
              background: '#FAFAFA',
              borderRadius: '16px',
              border: '1px dashed #CCCCCC',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '12px', color: '#999', marginBottom: '12px', textAlign: 'center' }}>
                ⚠️ Área restringida - Solo personal autorizado
              </p>
              <div style={{ marginBottom: '12px' }}>
                <input
                  type="email"
                  placeholder="Correo electrónico"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: '1px solid #E0E0E0',
                    fontSize: '13px',
                    background: 'white'
                  }}
                />
              </div>
              <div style={{ marginBottom: '12px' }}>
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: '1px solid #E0E0E0',
                    fontSize: '13px',
                    background: 'white'
                  }}
                />
              </div>
              <button
                onClick={handleAdminSubmit}
                disabled={loading}
                style={{
                  width: '100%',
                  background: '#6c757d',
                  color: 'white',
                  padding: '10px',
                  borderRadius: '30px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '500',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? 'Ingresando...' : 'Acceder como Administrador'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Login