// src/PAGINAS/Administrador/ConfigurarComisiones.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const ConfigurarComisiones = () => {
  const navigate = useNavigate()
  const [comisiones, setComisiones] = useState({
    citasVeterinarias: 10,
    serviciosCuidadores: 10,
    productosTienda: 8,
    membresias: 5
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const loadComisiones = async () => {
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

      await cargarComisiones()
    }

    loadComisiones()
  }, [])

  const cargarComisiones = async () => {
    setLoading(true)
    setError('')

    try {
      // ✅ RUTA CORRECTA: /users/admin/comisiones
      const response = await api.get('/users/admin/comisiones')

      console.log('📋 Respuesta comisiones:', response)

      if (response.success && response.data && response.data.estadisticas) {
        const stats = response.data.estadisticas
        setComisiones({
          citasVeterinarias: stats.porcentaje_comision || 10,
          serviciosCuidadores: stats.porcentaje_comision || 10,
          productosTienda: 8,
          membresias: 5
        })
      } else {
        // Mantener valores por defecto
        setComisiones({
          citasVeterinarias: 10,
          serviciosCuidadores: 10,
          productosTienda: 8,
          membresias: 5
        })
      }
    } catch (error) {
      console.error('Error cargando comisiones:', error)
      // Mantener valores por defecto
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      // Validar que los valores estén entre 0 y 30
      for (const [key, value] of Object.entries(comisiones)) {
        if (value < 0 || value > 30) {
          setError(`El valor para ${key} debe estar entre 0 y 30`)
          setLoading(false)
          return
        }
      }

      // ✅ RUTA CORRECTA: /users/admin/comisiones/1 (con ID)
      const response = await api.put('/users/admin/comisiones/1', {
        citas_veterinarias: comisiones.citasVeterinarias,
        servicios_cuidadores: comisiones.serviciosCuidadores,
        productos_tienda: comisiones.productosTienda,
        membresias: comisiones.membresias
      })

      if (response.success) {
        setSuccess('✅ Configuración guardada exitosamente')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.error || 'Error al guardar la configuración')
      }
    } catch (error) {
      console.error('Error guardando comisiones:', error)
      setError(error.message || 'Error al guardar la configuración')
    } finally {
      setLoading(false)
    }
  }

  if (loading && !comisiones.citasVeterinarias) {
    return (
      <>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Configurar Comisiones</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Define los porcentajes de comisión para cada tipo de servicio</p>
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
            <p style={{ color: '#666' }}>Cargando configuración...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Configurar Comisiones</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Define los porcentajes de comisión para cada tipo de servicio</p>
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
          {success}
        </div>
      )}

      <div style={{ maxWidth: '600px', margin: '0 auto', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ marginBottom: '28px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>🩺 Citas Veterinarias</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <input
              type="range"
              min="0"
              max="30"
              value={comisiones.citasVeterinarias}
              onChange={(e) => setComisiones({ ...comisiones, citasVeterinarias: parseInt(e.target.value) })}
              style={{ flex: 1 }}
            />
            <span style={{ fontSize: '18px', fontWeight: '600', color: '#EC5B13', minWidth: '50px' }}>
              {comisiones.citasVeterinarias}%
            </span>
          </div>
          <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
            Comisión aplicada a cada cita veterinaria agendada
          </p>
        </div>

        <div style={{ marginBottom: '28px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>🧹 Servicios de Cuidadores</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <input
              type="range"
              min="0"
              max="30"
              value={comisiones.serviciosCuidadores}
              onChange={(e) => setComisiones({ ...comisiones, serviciosCuidadores: parseInt(e.target.value) })}
              style={{ flex: 1 }}
            />
            <span style={{ fontSize: '18px', fontWeight: '600', color: '#EC5B13', minWidth: '50px' }}>
              {comisiones.serviciosCuidadores}%
            </span>
          </div>
          <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
            Comisión aplicada a servicios de cuidadores
          </p>
        </div>

        <div style={{ marginBottom: '28px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>🛒 Productos de Tienda</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <input
              type="range"
              min="0"
              max="30"
              value={comisiones.productosTienda}
              onChange={(e) => setComisiones({ ...comisiones, productosTienda: parseInt(e.target.value) })}
              style={{ flex: 1 }}
            />
            <span style={{ fontSize: '18px', fontWeight: '600', color: '#EC5B13', minWidth: '50px' }}>
              {comisiones.productosTienda}%
            </span>
          </div>
          <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
            Comisión aplicada a productos vendidos en la tienda
          </p>
        </div>

        <div style={{ marginBottom: '32px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>👑 Membresías Premium</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <input
              type="range"
              min="0"
              max="30"
              value={comisiones.membresias}
              onChange={(e) => setComisiones({ ...comisiones, membresias: parseInt(e.target.value) })}
              style={{ flex: 1 }}
            />
            <span style={{ fontSize: '18px', fontWeight: '600', color: '#EC5B13', minWidth: '50px' }}>
              {comisiones.membresias}%
            </span>
          </div>
          <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
            Comisión aplicada a membresías premium
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={loading}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: '40px',
            border: 'none',
            background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
            color: 'white',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? 'Guardando...' : 'Guardar configuración'}
        </button>
      </div>
    </>
  )
}

export default ConfigurarComisiones