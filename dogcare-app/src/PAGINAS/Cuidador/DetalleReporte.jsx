// src/PAGINAS/Cuidador/DetalleReporte.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const DetalleReporte = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actividad, setActividad] = useState(null)
  const [completando, setCompletando] = useState(false)
  const [showImageModal, setShowImageModal] = useState(null)

  useEffect(() => {
    const loadActividad = async () => {
      const userData = api.getCurrentUser()
      const userRole = api.getCurrentRole()

      if (!userData) {
        navigate('/login')
        return
      }

      if (userRole !== 'cuidador') {
        navigate('/')
        return
      }

      await cargarActividad()
    }

    loadActividad()
  }, [id])

  const cargarActividad = async () => {
    setLoading(true)
    setError('')

    try {
      console.log(`🔄 Cargando actividad ID: ${id}`)
      const response = await api.get(`/cuidador/actividades/${id}`)

      console.log('📡 Respuesta:', response)

      if (response.success && response.actividad) {
        setActividad(response.actividad)
      } else {
        setError('Actividad no encontrada')
      }
    } catch (error) {
      console.error('❌ Error:', error)
      setError(error.message || 'Error al cargar la actividad')
    } finally {
      setLoading(false)
    }
  }

  const marcarCompletada = async () => {
    if (window.confirm('¿Marcar esta actividad como completada?')) {
      setCompletando(true)
      try {
        const response = await api.put(`/cuidador/actividades/${id}/completar`, {
          estado: 'completada'
        })

        if (response.success) {
          alert('✅ Actividad marcada como completada')
          await cargarActividad()
        } else {
          alert('Error al marcar como completada')
        }
      } catch (error) {
        console.error('Error:', error)
        alert('Error al marcar la actividad')
      } finally {
        setCompletando(false)
      }
    }
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  const getEstadoConfig = (estado) => {
    const configs = {
      'pendiente': { label: 'Pendiente', color: '#FF9800', bg: '#FFF3E0', icon: '⏳' },
      'completada': { label: 'Completada', color: '#4CAF50', bg: '#E8F5E9', icon: '✅' },
      'cancelada': { label: 'Cancelada', color: '#F44336', bg: '#FFEBEE', icon: '❌' },
      'en_progreso': { label: 'En progreso', color: '#2196F3', bg: '#E3F2FD', icon: '🔄' }
    }
    return configs[estado] || configs['pendiente']
  }

  const handleImprimir = () => {
    window.print()
  }

  const handleCompartir = () => {
    const url = window.location.href
    navigator.clipboard.writeText(url)
    alert('✅ Enlace copiado al portapapeles')
  }

  const calcularDuracion = () => {
    if (actividad?.hora_inicio && actividad?.hora_fin) {
      const inicio = actividad.hora_inicio.split(':')
      const fin = actividad.hora_fin.split(':')
      const horas = parseInt(fin[0]) - parseInt(inicio[0])
      const minutos = (parseInt(fin[1]) - parseInt(inicio[1])) / 60
      const totalHoras = horas + minutos
      if (totalHoras === 1) return '1 hora'
      if (totalHoras < 1) return `${Math.round(totalHoras * 60)} minutos`
      return `${totalHoras} horas`
    }
    return 'No especificada'
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/cuidador/historial-actividades')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver al historial
        </button>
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
            <p>Cargando actividad...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  if (error || !actividad) {
    return (
      <>
        <button onClick={() => navigate('/cuidador/historial-actividades')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver al historial
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>❌</span>
          <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error || 'Actividad no encontrada'}</p>
          <button onClick={() => navigate('/cuidador/historial-actividades')} style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '30px', background: '#EC5B13', color: 'white', border: 'none', cursor: 'pointer' }}>Volver</button>
        </div>
      </>
    )
  }

  const estadoConfig = getEstadoConfig(actividad.estado)

  return (
    <>
      <button onClick={() => navigate('/cuidador/historial-actividades')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver al historial
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Detalle de Reporte</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Información completa de la actividad</p>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '28px', padding: '28px', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>

        {/* Header con título y estado */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #F0F0F0' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#333', margin: 0 }}>{actividad.titulo}</h2>
            <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>ID: #{actividad.id}</p>
          </div>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 16px',
            borderRadius: '30px',
            fontSize: '13px',
            fontWeight: '500',
            backgroundColor: estadoConfig.bg,
            color: estadoConfig.color
          }}>
            <span>{estadoConfig.icon}</span> {estadoConfig.label}
          </span>
        </div>

        {/* Información de la mascota */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #F0F0F0', flexWrap: 'wrap' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', overflow: 'hidden', background: '#FEF3E8', flexShrink: 0 }}>
            <img
              src={actividad.mascota?.foto || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop'}
              alt={actividad.mascota?.nombre}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>{actividad.mascota?.nombre || actividad.mascota}</h3>
            <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>
              {actividad.mascota?.raza || 'Raza no especificada'} • {actividad.mascota?.edad || 'Edad no especificada'}
            </p>
            {actividad.mascota?.descripcion && (
              <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>{actividad.mascota.descripcion}</p>
            )}
          </div>
        </div>

        {/* Información de la cita */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#EC5B13' }}>📋 Información de la actividad</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '12px', color: '#999' }}>📅 Fecha</span>
              <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{actividad.fecha}</p>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: '#999' }}>⏰ Horario</span>
              <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{actividad.hora_inicio || actividad.hora} - {actividad.hora_fin}</p>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: '#999' }}>⏱️ Duración</span>
              <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{calcularDuracion()}</p>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: '#999' }}>💰 Precio</span>
              <p style={{ fontWeight: '500', color: '#EC5B13', margin: '4px 0 0 0' }}>{formatCOP(actividad.precio || 35000)}</p>
            </div>
          </div>
        </div>

        {/* Descripción de la actividad */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#EC5B13' }}>📝 Descripción de la actividad</h3>
          <p style={{ fontSize: '14px', color: '#666', backgroundColor: '#F9F9F9', padding: '16px', borderRadius: '16px', lineHeight: '1.5' }}>
            {actividad.descripcion}
          </p>
        </div>

        {/* Información del dueño */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#EC5B13' }}>👤 Información del cliente</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', backgroundColor: '#F9F9F9', padding: '16px', borderRadius: '16px' }}>
            <div>
              <span style={{ fontSize: '12px', color: '#999' }}>Nombre</span>
              <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{actividad.cliente || actividad.dueno?.nombre || 'No especificado'}</p>
            </div>
            {actividad.dueno?.email && (
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>📧 Email</span>
                <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{actividad.dueno.email}</p>
              </div>
            )}
            {actividad.dueno?.telefono && (
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>📞 Teléfono</span>
                <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{actividad.dueno.telefono}</p>
              </div>
            )}
            {actividad.dueno?.direccion && (
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>📍 Dirección</span>
                <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{actividad.dueno.direccion}</p>
              </div>
            )}
          </div>
        </div>

        {/* Notas adicionales */}
        {actividad.notas && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px', color: '#EC5B13' }}>📝 Notas adicionales</h3>
            <p style={{ fontSize: '14px', color: '#666', backgroundColor: '#F9F9F9', padding: '16px', borderRadius: '16px', lineHeight: '1.5' }}>
              {actividad.notas}
            </p>
          </div>
        )}

        {/* Galería de fotos */}
        {actividad.fotos && actividad.fotos.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#EC5B13' }}>📸 Galería de fotos</h3>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {actividad.fotos.map((foto, idx) => (
                <div
                  key={idx}
                  onClick={() => setShowImageModal(foto)}
                  style={{ cursor: 'pointer' }}
                >
                  <img
                    src={foto}
                    alt={`Foto ${idx + 1}`}
                    style={{ width: '100px', height: '100px', borderRadius: '12px', objectFit: 'cover', border: '2px solid #F0F0F0' }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Botones de acción */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'space-between', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #F0F0F0', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <button
              onClick={handleImprimir}
              style={{
                padding: '10px 24px',
                borderRadius: '30px',
                border: '1px solid #EC5B13',
                background: 'transparent',
                color: '#EC5B13',
                cursor: 'pointer',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              🖨️ Imprimir
            </button>
            <button
              onClick={handleCompartir}
              style={{
                padding: '10px 24px',
                borderRadius: '30px',
                border: '1px solid #2196F3',
                background: 'transparent',
                color: '#2196F3',
                cursor: 'pointer',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              📤 Compartir
            </button>
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {actividad.estado === 'pendiente' && (
              <button
                onClick={marcarCompletada}
                disabled={completando}
                style={{
                  padding: '10px 24px',
                  borderRadius: '30px',
                  border: 'none',
                  background: completando ? '#a5d6a7' : 'linear-gradient(135deg, #4CAF50, #45a049)',
                  color: 'white',
                  cursor: completando ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  opacity: completando ? 0.7 : 1
                }}
              >
                {completando ? 'Procesando...' : '✅ Completar servicio'}
              </button>
            )}
            <button
              onClick={() => navigate('/cuidador/historial-actividades')}
              style={{
                padding: '10px 24px',
                borderRadius: '30px',
                border: 'none',
                background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                color: 'white',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Volver al historial
            </button>
          </div>
        </div>
      </div>

      {/* Modal de imagen ampliada */}
      {showImageModal && (
        <>
          <div
            onClick={() => setShowImageModal(null)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.9)',
              zIndex: 2000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <img
              src={showImageModal}
              alt="Vista ampliada"
              style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }}
            />
            <button
              onClick={() => setShowImageModal(null)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'white',
                border: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                fontSize: '24px',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
        </>
      )}

      <style>{`
        @media print {
          button {
            display: none;
          }
          body {
            padding: 20px;
          }
          .no-print {
            display: none;
          }
        }
      `}</style>
    </>
  )
}

export default DetalleReporte