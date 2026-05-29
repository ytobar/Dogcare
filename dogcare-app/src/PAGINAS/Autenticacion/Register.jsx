// src/PAGINAS/Autenticacion/Register.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../utils/api'  // ← IMPORTAR API

const Register = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'cliente'
  })
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Obtener ruta de redirección según el rol
  const getRedirectPath = (rol) => {
    const paths = {
      'cliente': '/cliente/dashboard',
      'veterinario': '/veterinario/dashboard',
      'cuidador': '/cuidador/dashboard',
      'admin': '/admin/dashboard',
      'administrador': '/admin/dashboard'
    }
    return paths[rol] || '/cliente/dashboard'
  }

  // Handle submit usando api.js
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validaciones
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }
    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }
    if (!acceptTerms) {
      setError('Debes aceptar los términos y condiciones')
      return
    }

    setLoading(true)

    try {
      console.log('📝 Enviando registro al backend:', {
        name: formData.fullName,
        email: formData.email,
        role: formData.role
      })

      // Usar el método register de api.js
      const response = await api.register({
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: formData.role
      })

      console.log('📡 Respuesta del backend:', response)

      if (response.success) {
        // El registro fue exitoso, el usuario ya está autenticado
        const user = api.getCurrentUser()
        const redirectPath = getRedirectPath(user?.rol || user?.role || formData.role)
        navigate(redirectPath)
      } else {
        setError(response.error || 'Error al registrar usuario')
      }
    } catch (error) {
      console.error('❌ Error de registro:', error)
      setError(error.message || 'Error al conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  // Social register (placeholder)
  const handleSocialRegister = (provider) => {
    console.log(`Iniciando registro con ${provider}...`)
    alert(`Redirigiendo a ${provider} para completar el registro...`)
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
        maxWidth: '520px',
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
            Crear cuenta nueva
          </h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>
            Únete a DogCare y cuida a tu mascota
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
            onClick={() => handleSocialRegister('Google')}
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
            Registrarse con Google
          </button>

          <button
            onClick={() => handleSocialRegister('Facebook')}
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
            Registrarse con Facebook
          </button>

          <button
            onClick={() => handleSocialRegister('Apple')}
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
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#1C1C1E'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#000000'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.02.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
            </svg>
            Registrarse con Apple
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
          <span style={{ margin: '0 16px' }}>o regístrate con email</span>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #E0E0E0' }} />
        </div>

        {/* Formulario de email */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '8px'
            }}>
              Nombre completo *
            </label>
            <input
              type="text"
              placeholder="Juan Pérez"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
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

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '8px'
            }}>
              Correo electrónico *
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
                fontSize: '16px'
              }}
              required
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '8px'
            }}>
              Teléfono
            </label>
            <input
              type="tel"
              placeholder="+34 000 000 000"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '12px',
                border: '1px solid #E0E0E0',
                fontSize: '16px'
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '8px'
            }}>
              Contraseña *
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
            <div style={{ fontSize: '12px', color: '#666666', marginTop: '8px' }}>
              Mínimo 6 caracteres
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '8px'
            }}>
              Confirmar contraseña *
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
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

          {/* Selector de rol */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '12px'
            }}>
              Selecciona tu rol en DogCare
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '12px'
            }}>
              {[
                { value: 'cliente', label: 'Dueño de mascota', icon: '🐕' },
                { value: 'veterinario', label: 'Veterinario', icon: '🩺' },
                { value: 'cuidador', label: 'Cuidador', icon: '🧹' },
                { value: 'admin', label: 'Administrador', icon: '👑' }
              ].map((role) => (
                <div
                  key={role.value}
                  onClick={() => setFormData({ ...formData, role: role.value })}
                  style={{
                    padding: '12px',
                    borderRadius: '16px',
                    border: formData.role === role.value ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                    backgroundColor: formData.role === role.value ? '#FEF3E8' : '#FFFFFF',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ fontSize: '24px', marginBottom: '4px' }}>{role.icon}</div>
                  <div style={{ fontSize: '12px', fontWeight: '500', color: '#333333' }}>{role.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '32px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                required
              />
              <span style={{ fontSize: '14px', color: '#666666' }}>
                Acepto los <Link to="/terminos" style={{ color: '#EC5B13' }}>Términos y Condiciones</Link> y la{' '}
                <Link to="/privacidad" style={{ color: '#EC5B13' }}>Política de Privacidad</Link>
              </span>
            </label>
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
            {loading ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>

        {/* Enlace a login */}
        <p style={{ textAlign: 'center', fontSize: '14px', color: '#666666' }}>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" style={{ color: '#EC5B13', textDecoration: 'none', fontWeight: '500' }}>
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register