// src/PAGINAS/Autenticacion/VerificacionCorreo.jsx
import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import api from '../../utils/api'

const VerificacionCorreo = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [timeLeft, setTimeLeft] = useState(120) // 2 minutos en segundos
  const [canResend, setCanResend] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)

  // Obtener email del usuario (de parámetros URL o del usuario autenticado)
  const emailFromUrl = searchParams.get('email')
  const currentUser = api.getCurrentUser()
  const userEmail = emailFromUrl || currentUser?.email || ''

  // Verificar si ya viene con código en la URL (desde el email)
  useEffect(() => {
    const codeFromUrl = searchParams.get('code')
    if (codeFromUrl && codeFromUrl.length === 6) {
      // Auto-llenar el código si viene en la URL
      const codeDigits = codeFromUrl.split('')
      setCode(codeDigits)
      // Auto-verificar
      setTimeout(() => {
        handleVerifyWithCode(codeFromUrl)
      }, 500)
    }
  }, [])

  // Temporizador para reenvío
  useEffect(() => {
    if (timeLeft > 0 && !canResend) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && !canResend) {
      setCanResend(true)
    }
  }, [timeLeft, canResend])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleCodeChange = (index, value) => {
    if (value.length > 1) return
    if (!/^\d*$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)

    // Auto-focus al siguiente input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-input-${index + 1}`)
      if (nextInput) nextInput.focus()
    }

    // Limpiar error cuando el usuario empieza a escribir
    if (error) setError('')
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-input-${index - 1}`)
      if (prevInput) prevInput.focus()
    }
  }

  const handleVerifyWithCode = async (verificationCode) => {
    setIsVerifying(true)

    try {
      // TODO: Conectar con endpoint real cuando esté disponible
      // const response = await api.post('/auth/verify-email', { 
      //   email: userEmail, 
      //   code: verificationCode 
      // }, false)

      console.log('🔐 Verificando código:', verificationCode, 'para:', userEmail)

      // Simulación temporal (cambiar cuando el backend tenga el endpoint)
      setSuccess('✅ ¡Correo verificado exitosamente!')

      // Actualizar estado de verificación en localStorage
      const user = api.getCurrentUser()
      if (user) {
        user.isVerified = true
        localStorage.setItem('dogcare_user', JSON.stringify(user))
      }

      setTimeout(() => {
        const redirectPath = api.getCurrentRole() === 'admin' ? '/admin/dashboard' : '/dashboard'
        navigate(redirectPath)
      }, 2000)
    } catch (error) {
      setError(error.message || 'Código incorrecto o expirado')
    } finally {
      setIsVerifying(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    const verificationCode = code.join('')

    if (verificationCode.length !== 6) {
      setError('Por favor ingresa el código completo de 6 dígitos')
      return
    }

    await handleVerifyWithCode(verificationCode)
  }

  const handleResendCode = async () => {
    if (!canResend || isResending) return

    setIsResending(true)

    try {
      // TODO: Conectar con endpoint real cuando esté disponible
      // const response = await api.post('/auth/resend-verification', { 
      //   email: userEmail 
      // }, false)

      console.log('🔐 Reenviando código a:', userEmail)

      setSuccess('✅ Hemos reenviado un nuevo código a tu correo electrónico')
      setError('')
      setCode(['', '', '', '', '', ''])
      setTimeLeft(120)
      setCanResend(false)

      // Focus en el primer input
      setTimeout(() => {
        const firstInput = document.getElementById('code-input-0')
        if (firstInput) firstInput.focus()
      }, 100)

      // Limpiar mensaje de éxito después de 3 segundos
      setTimeout(() => setSuccess(''), 3000)
    } catch (error) {
      setError(error.message || 'Error al reenviar el código')
    } finally {
      setIsResending(false)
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
            Verifica tu cuenta
          </h1>
          <p style={{ fontSize: '16px', color: '#666666', marginBottom: '8px' }}>
            Te hemos enviado un código de verificación a
          </p>
          <p style={{ fontSize: '16px', fontWeight: '600', color: '#EC5B13' }}>
            {userEmail || 'tu correo electrónico'}
          </p>
        </div>

        {/* Mensajes */}
        {error && (
          <div style={{
            backgroundColor: '#FFEBEE',
            color: '#C62828',
            padding: '12px 16px',
            borderRadius: '12px',
            marginBottom: '24px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>⚠️</span> {error}
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: '#E8F5E9',
            color: '#2E7D32',
            padding: '12px 16px',
            borderRadius: '12px',
            marginBottom: '24px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>✓</span> {success}
          </div>
        )}

        {/* Formulario de código */}
        <form onSubmit={handleVerify}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '500',
              color: '#333333',
              marginBottom: '16px',
              textAlign: 'center'
            }}>
              Ingresa el código de 6 dígitos
            </label>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              {code.map((digit, index) => (
                <input
                  key={index}
                  id={`code-input-${index}`}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleCodeChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  disabled={isVerifying}
                  style={{
                    width: '52px',
                    height: '60px',
                    textAlign: 'center',
                    fontSize: '28px',
                    fontWeight: '600',
                    fontFamily: 'monospace',
                    borderRadius: '12px',
                    border: error ? '2px solid #C62828' : '1px solid #E0E0E0',
                    backgroundColor: isVerifying ? '#F5F5F5' : '#FFFFFF',
                    transition: 'all 0.2s ease'
                  }}
                  autoFocus={index === 0 && !isVerifying}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            style={{
              width: '100%',
              backgroundColor: '#EC5B13',
              color: '#FFFFFF',
              padding: '14px',
              borderRadius: '40px',
              border: 'none',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isVerifying ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.3s ease',
              marginBottom: '16px',
              opacity: isVerifying ? 0.7 : 1
            }}
            onMouseEnter={(e) => !isVerifying && (e.target.style.backgroundColor = '#D44F0F')}
            onMouseLeave={(e) => !isVerifying && (e.target.style.backgroundColor = '#EC5B13')}
          >
            {isVerifying ? 'Verificando...' : 'Verificar cuenta'}
          </button>
        </form>

        {/* Reenvío de código */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          {!canResend ? (
            <p style={{ fontSize: '14px', color: '#666666' }}>
              ¿No recibiste el código? Puedes reenviarlo en{' '}
              <span style={{ color: '#EC5B13', fontWeight: '600' }}>
                {formatTime(timeLeft)}
              </span>
            </p>
          ) : (
            <button
              onClick={handleResendCode}
              disabled={isResending}
              style={{
                background: 'none',
                border: 'none',
                color: isResending ? '#999' : '#EC5B13',
                fontSize: '14px',
                cursor: isResending ? 'not-allowed' : 'pointer',
                textDecoration: 'underline',
                fontWeight: '500'
              }}
            >
              {isResending ? 'Enviando...' : 'Reenviar código'}
            </button>
          )}
        </div>

        {/* Enlace a login */}
        <p style={{ textAlign: 'center', fontSize: '14px', color: '#666666' }}>
          <Link to="/login" style={{ color: '#EC5B13', textDecoration: 'none', fontWeight: '500' }}>
            Volver a inicio de sesión
          </Link>
        </p>
      </div>
    </div>
  )
}

export default VerificacionCorreo