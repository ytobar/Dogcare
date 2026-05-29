// src/PAGINAS/Autenticacion/RecuperarContraseña.jsx
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const RecuperarContraseña = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [step, setStep] = useState(1) // 1: email, 2: codigo, 3: nueva contraseña
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendDisabled, setResendDisabled] = useState(false)
  const [countdown, setCountdown] = useState(60)

  // Countdown para reenvío
  const startCountdown = () => {
    setResendDisabled(true)
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          setResendDisabled(false)
          return 60
        }
        return prev - 1
      })
    }, 1000)
  }

  // Paso 1: Enviar código al email
  const handleSendCode = async (e) => {
    e.preventDefault()
    if (!email) {
      setError('Por favor ingresa tu correo electrónico')
      return
    }

    setLoading(true)
    setError('')

    try {
      // TODO: Conectar con endpoint real cuando esté disponible
      // const response = await api.post('/auth/forgot-password', { email }, false)

      // Simulación temporal (cambiar cuando el backend tenga el endpoint)
      console.log('🔐 Enviando código a:', email)

      setSuccess(`✅ Hemos enviado un código de verificación a ${email}`)
      startCountdown()
      setTimeout(() => {
        setStep(2)
        setLoading(false)
      }, 1000)
    } catch (error) {
      setError(error.message || 'Error al enviar el código')
      setLoading(false)
    }
  }

  // Paso 2: Verificar código
  const handleVerifyCode = async (e) => {
    e.preventDefault()
    if (!code || code.length !== 6) {
      setError('Por favor ingresa el código de 6 dígitos')
      return
    }

    setLoading(true)
    setError('')

    try {
      // TODO: Conectar con endpoint real cuando esté disponible
      // const response = await api.post('/auth/verify-code', { email, code }, false)

      console.log('🔐 Verificando código:', code)

      setSuccess('✅ Código verificado correctamente')
      setTimeout(() => {
        setStep(3)
        setLoading(false)
      }, 1000)
    } catch (error) {
      setError(error.message || 'Código incorrecto o expirado')
      setLoading(false)
    }
  }

  // Reenviar código
  const handleResendCode = async () => {
    setLoading(true)

    try {
      // TODO: Conectar con endpoint real cuando esté disponible
      // const response = await api.post('/auth/resend-code', { email }, false)

      console.log('🔐 Reenviando código a:', email)

      setSuccess('✅ Hemos reenviado un nuevo código a tu correo')
      startCountdown()
      setTimeout(() => setSuccess(''), 3000)
    } catch (error) {
      setError(error.message || 'Error al reenviar el código')
    } finally {
      setLoading(false)
    }
  }

  // Paso 3: Resetear contraseña
  const handleResetPassword = async (e) => {
    e.preventDefault()
    setError('')

    if (newPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }

    setLoading(true)

    try {
      // TODO: Conectar con endpoint real cuando esté disponible
      // const response = await api.post('/auth/reset-password', { email, code, newPassword }, false)

      console.log('🔐 Nueva contraseña establecida para:', email)

      setSuccess('✅ ¡Contraseña actualizada exitosamente!')
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } catch (error) {
      setError(error.message || 'Error al actualizar la contraseña')
    } finally {
      setLoading(false)
    }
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
            Recuperar contraseña
          </h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>
            {step === 1 && 'Te enviaremos un código para restablecer tu contraseña'}
            {step === 2 && 'Ingresa el código que enviamos a tu correo'}
            {step === 3 && 'Crea una nueva contraseña para tu cuenta'}
          </p>
        </div>

        {/* Mensajes de error y éxito */}
        {error && (
          <div style={{
            backgroundColor: '#FFEBEE',
            color: '#C62828',
            padding: '12px 16px',
            borderRadius: '12px',
            marginBottom: '24px',
            fontSize: '14px'
          }}>
            ❌ {error}
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: '#E8F5E9',
            color: '#2E7D32',
            padding: '12px 16px',
            borderRadius: '12px',
            marginBottom: '24px',
            fontSize: '14px'
          }}>
            ✅ {success}
          </div>
        )}

        {/* Paso 1: Ingresar email */}
        {step === 1 && (
          <form onSubmit={handleSendCode}>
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: '1px solid #E0E0E0',
                  fontSize: '16px',
                  transition: 'border-color 0.3s ease'
                }}
                required
                disabled={loading}
              />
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
              {loading ? 'Enviando...' : 'Enviar código'}
            </button>
          </form>
        )}

        {/* Paso 2: Ingresar código de verificación */}
        {step === 2 && (
          <form onSubmit={handleVerifyCode}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#333333',
                marginBottom: '8px'
              }}>
                Código de verificación
              </label>
              <input
                type="text"
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                maxLength="6"
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: '1px solid #E0E0E0',
                  fontSize: '16px',
                  textAlign: 'center',
                  letterSpacing: '4px',
                  fontFamily: 'monospace'
                }}
                required
                disabled={loading}
              />
            </div>

            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <button
                type="button"
                onClick={handleResendCode}
                disabled={resendDisabled || loading}
                style={{
                  background: 'none',
                  border: 'none',
                  color: resendDisabled ? '#999' : '#EC5B13',
                  fontSize: '14px',
                  cursor: resendDisabled ? 'not-allowed' : 'pointer',
                  textDecoration: 'underline'
                }}
              >
                {resendDisabled ? `Reenviar (${countdown}s)` : 'Reenviar código'}
              </button>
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
              {loading ? 'Verificando...' : 'Verificar código'}
            </button>
          </form>
        )}

        {/* Paso 3: Nueva contraseña */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#333333',
                marginBottom: '8px'
              }}>
                Nueva contraseña
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: '1px solid #E0E0E0',
                  fontSize: '16px'
                }}
                required
                disabled={loading}
              />
              <div style={{ fontSize: '12px', color: '#666666', marginTop: '8px' }}>
                Mínimo 6 caracteres
              </div>
            </div>

            <div style={{ marginBottom: '32px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#333333',
                marginBottom: '8px'
              }}>
                Confirmar contraseña
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: '1px solid #E0E0E0',
                  fontSize: '16px'
                }}
                required
                disabled={loading}
              />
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
              {loading ? 'Actualizando...' : 'Restablecer contraseña'}
            </button>
          </form>
        )}

        {/* Enlace a inicio de sesión */}
        <p style={{ textAlign: 'center', fontSize: '14px', color: '#666666' }}>
          <Link to="/login" style={{ color: '#EC5B13', textDecoration: 'none', fontWeight: '500' }}>
            Volver a inicio de sesión
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RecuperarContraseña