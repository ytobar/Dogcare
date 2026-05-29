// src/PAGINAS/Administrador/ConfiguracionGeneral.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const ConfiguracionGeneral = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [config, setConfig] = useState({
    nombre_app: 'DogCare',
    email_contacto: 'info@dogcare.com',
    telefono_contacto: '+57 300 123 4567',
    direccion: 'Calle 123 #45-67, Bogotá',
    horario_atencion: 'Lun-Vie 9am-6pm',
    tiempo_cancelacion_horas: 24,
    porcentaje_reembolso: 50,
    notificaciones_email: true,
    notificaciones_sms: false
  })

  useEffect(() => {
    const loadConfig = async () => {
      const userData = api.getCurrentUser()
      const userRole = api.getCurrentRole()

      if (!userData) {
        navigate('/login')
        return
      }

      if (userRole !== 'admin' && userRole !== 'administrador') {
        navigate('/')
        return
      }

      await cargarConfiguracion()
    }

    loadConfig()
  }, [navigate])

  const cargarConfiguracion = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get(`/users/configuracion`)

      console.log('📊 Respuesta configuración:', response)

      if (response.success && response.data) {
        setConfig({
          nombre_app: response.data.nombre_app || config.nombre_app,
          email_contacto: response.data.email_contacto || config.email_contacto,
          telefono_contacto: response.data.telefono_contacto || config.telefono_contacto,
          direccion: response.data.direccion || config.direccion,
          horario_atencion: response.data.horario_atencion || config.horario_atencion,
          tiempo_cancelacion_horas: response.data.tiempo_cancelacion_horas || config.tiempo_cancelacion_horas,
          porcentaje_reembolso: response.data.porcentaje_reembolso || config.porcentaje_reembolso,
          notificaciones_email: response.data.notificaciones_email !== undefined ? response.data.notificaciones_email : config.notificaciones_email,
          notificaciones_sms: response.data.notificaciones_sms !== undefined ? response.data.notificaciones_sms : config.notificaciones_sms
        })
      }
    } catch (err) {
      console.error('❌ Error cargando configuración:', err)
      setError('No se pudo cargar la configuración')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setConfig(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await api.put(`/users/configuracion`, config)

      if (response.success) {
        setSuccess('Configuración guardada exitosamente')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.error || 'Error al guardar la configuración')
      }
    } catch (err) {
      console.error('❌ Error guardando configuración:', err)
      setError('Error al guardar la configuración')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Configuración General</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Administra la configuración global de la plataforma</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '3px solid #F3F3F3',
              borderTop: '3px solid #EC5B13',
              borderRadius: '50%',
              margin: '0 auto 16px auto',
              animation: 'spin 1s linear infinite'
            }} />
            <p>Cargando configuración...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Configuración General</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Administra la configuración global de la plataforma</p>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#FFEBEE',
          color: '#C62828',
          padding: '12px 16px',
          borderRadius: '12px',
          marginBottom: '20px',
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
          marginBottom: '20px',
          fontSize: '14px'
        }}>
          ✅ {success}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '24px', color: '#333' }}>Información General</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#555' }}>Nombre de la aplicación</label>
            <input
              type="text"
              name="nombre_app"
              value={config.nombre_app}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px', border: '1px solid #E0E0E0', borderRadius: '12px', fontSize: '14px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#555' }}>Email de contacto</label>
            <input
              type="email"
              name="email_contacto"
              value={config.email_contacto}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px', border: '1px solid #E0E0E0', borderRadius: '12px', fontSize: '14px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#555' }}>Teléfono de contacto</label>
            <input
              type="text"
              name="telefono_contacto"
              value={config.telefono_contacto}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px', border: '1px solid #E0E0E0', borderRadius: '12px', fontSize: '14px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#555' }}>Dirección</label>
            <input
              type="text"
              name="direccion"
              value={config.direccion}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px', border: '1px solid #E0E0E0', borderRadius: '12px', fontSize: '14px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#555' }}>Horario de atención</label>
            <input
              type="text"
              name="horario_atencion"
              value={config.horario_atencion}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px', border: '1px solid #E0E0E0', borderRadius: '12px', fontSize: '14px' }}
            />
          </div>
        </div>

        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '24px', color: '#333' }}>Políticas de Cancelación</h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '32px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#555' }}>Tiempo mínimo (horas)</label>
            <input
              type="number"
              name="tiempo_cancelacion_horas"
              value={config.tiempo_cancelacion_horas}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px', border: '1px solid #E0E0E0', borderRadius: '12px', fontSize: '14px' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#555' }}>Porcentaje de reembolso</label>
            <input
              type="number"
              name="porcentaje_reembolso"
              value={config.porcentaje_reembolso}
              onChange={handleChange}
              style={{ width: '100%', padding: '12px', border: '1px solid #E0E0E0', borderRadius: '12px', fontSize: '14px' }}
            />
            <span style={{ fontSize: '12px', color: '#999' }}>% a reembolsar en caso de cancelación</span>
          </div>
        </div>

        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '24px', color: '#333' }}>Notificaciones</h3>

        <div style={{ display: 'flex', gap: '32px', marginBottom: '32px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="notificaciones_email"
              checked={config.notificaciones_email}
              onChange={handleChange}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <span>Notificaciones por email</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="notificaciones_sms"
              checked={config.notificaciones_sms}
              onChange={handleChange}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <span>Notificaciones por SMS</span>
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '24px', borderTop: '1px solid #F0F0F0' }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '12px 32px',
              background: saving ? '#ccc' : 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              border: 'none',
              borderRadius: '30px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: saving ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {saving ? 'Guardando...' : 'Guardar configuración'}
          </button>
        </div>
      </form>
    </>
  )
}

export default ConfiguracionGeneral