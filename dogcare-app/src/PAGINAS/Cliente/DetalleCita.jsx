// src/PAGINAS/Cliente/DetalleCita.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../utils/api'

const DetalleCita = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cita, setCita] = useState(null)
  const [diagnostico, setDiagnostico] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelando, setCancelando] = useState(false)

  useEffect(() => {
    const loadCita = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }

      await loadCitaData()
    }

    loadCita()
  }, [id])

  const loadCitaData = async () => {
    setLoading(true)
    setError('')

    try {
      console.log(`🔍 Cargando detalle de cita ID: ${id}`)
      const response = await api.get(`/appointments/${id}`)

      console.log('📡 Respuesta detalle:', response)

      if (response.success && response.appointment) {
        const apt = response.appointment

        console.log(`📋 Estado de la cita: ${apt.status}`)

        const citaFormatted = {
          id: apt.id,
          tipo: apt.service_type === 'veterinaria' ? 'veterinario' : 'cuidador',
          mascotaNombre: apt.pet_name || 'Mascota',
          mascotaId: apt.pet_id,
          profesionalNombre: apt.veterinarian_name || (apt.service_type === 'veterinaria' ? 'Veterinario' : 'Cuidador'),
          profesionalPrecio: apt.service_type === 'veterinaria' ? '$45.000' : '$15.000/h',
          fecha: apt.appointment_date,
          hora: apt.hora || new Date(apt.appointment_date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
          estado: apt.status,
          notas: apt.notes || '',
          created_at: apt.created_at,
          owner_name: apt.owner_name,
          owner_phone: apt.owner_phone
        }

        setCita(citaFormatted)

        // ✅ Si la cita está completada, cargar el diagnóstico
        if (apt.status === 'completada') {
          await cargarDiagnostico(apt.pet_id)
        }
      } else {
        setError('Cita no encontrada')
      }
    } catch (error) {
      console.error('❌ Error cargando cita:', error)
      setError(error.response?.data?.error || error.message || 'Error al cargar los detalles de la cita')
    } finally {
      setLoading(false)
    }
  }

  // ✅ FUNCIÓN CORREGIDA: Usar la ruta pública /mascota/:id/historial
  const cargarDiagnostico = async (petId) => {
    try {
      console.log(`🔍 Cargando diagnóstico para mascota ID: ${petId}`)
      // ✅ RUTA CORREGIDA (sin /veterinario)
      const response = await api.get(`/mascota/${petId}/historial`)

      console.log('📡 Respuesta historial:', response)

      if (response.success && response.historial && response.historial.length > 0) {
        // Tomar el diagnóstico más reciente (el primero de la lista)
        const diagnosticoReciente = response.historial[0]
        setDiagnostico({
          fecha: diagnosticoReciente.fecha,
          tipo: diagnosticoReciente.tipo,
          diagnostico: diagnosticoReciente.diagnostico,
          tratamiento: diagnosticoReciente.tratamiento,
          medicamentos: diagnosticoReciente.medicamentos || 'No especificados',
          notas: diagnosticoReciente.notas || '',
          veterinario: diagnosticoReciente.veterinario || 'Veterinario'
        })
        console.log('✅ Diagnóstico cargado:', diagnosticoReciente)
      } else {
        console.log('📋 No hay diagnóstico para esta mascota')
        setDiagnostico(null)
      }
    } catch (error) {
      console.error('❌ Error cargando diagnóstico:', error)
      setDiagnostico(null)
    }
  }

  const cancelarCita = async () => {
    if (window.confirm('¿Estás seguro de que deseas cancelar esta cita?')) {
      setCancelando(true)
      try {
        console.log(`🗑️ Cancelando cita ID: ${id}`)
        const response = await api.put(`/appointments/${id}/cancel`, { status: 'cancelada' })

        console.log('📡 Respuesta cancelación:', response)

        if (response.success) {
          alert('✅ Cita cancelada exitosamente')
          navigate('/cliente/mis-citas')
        } else {
          alert(response.error || 'Error al cancelar la cita')
        }
      } catch (error) {
        console.error('❌ Error cancelando cita:', error)
        alert(error.response?.data?.error || 'Error al cancelar la cita')
      } finally {
        setCancelando(false)
      }
    }
  }

  const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'Fecha no disponible'
    const fecha = new Date(fechaISO)
    return fecha.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  }

  const getEstadoConfig = (estado) => {
    const configs = {
      'pendiente': {
        label: 'Pendiente',
        color: '#FF9800',
        bg: '#FFF3E0',
        mensaje: '⏳ Cita pendiente de confirmación por el veterinario',
        icon: '⏳'
      },
      'confirmada': {
        label: 'Confirmada',
        color: '#4CAF50',
        bg: '#E8F5E9',
        mensaje: '✓ Cita confirmada - Por favor llegar 10 minutos antes',
        icon: '✓'
      },
      'completada': {
        label: 'Completada',
        color: '#4CAF50',
        bg: '#E8F5E9',
        mensaje: '✔️ Esta cita ya ha sido completada. ¡Gracias por confiar en nosotros!',
        icon: '✔️'
      },
      'cancelada': {
        label: 'Cancelada',
        color: '#F44336',
        bg: '#FFEBEE',
        mensaje: '❌ Esta cita ha sido cancelada',
        icon: '❌'
      }
    }
    return configs[estado] || configs['pendiente']
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/cliente/mis-citas')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a Mis Citas
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{
            width: '50px', height: '50px', margin: '0 auto 20px',
            border: '3px solid #F3F3F3', borderTop: '3px solid #EC5B13',
            borderRadius: '50%', animation: 'spin 1s linear infinite'
          }} />
          <p style={{ color: '#666' }}>Cargando detalles de la cita...</p>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </>
    )
  }

  if (error || !cita) {
    return (
      <>
        <button onClick={() => navigate('/cliente/mis-citas')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a Mis Citas
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>❌</span>
          <p style={{ fontSize: '18px', fontWeight: '600', color: '#333', marginTop: '16px' }}>{error || 'Cita no encontrada'}</p>
          <button
            onClick={() => navigate('/cliente/mis-citas')}
            style={{
              marginTop: '24px',
              padding: '12px 28px',
              backgroundColor: '#EC5B13',
              color: 'white',
              borderRadius: '40px',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Volver a Mis Citas
          </button>
        </div>
      </>
    )
  }

  const estadoConfig = getEstadoConfig(cita.estado)
  const puedeCancelar = (cita.estado === 'pendiente' || cita.estado === 'confirmada')
  const esCompletada = cita.estado === 'completada'
  const esCancelada = cita.estado === 'cancelada'

  return (
    <>
      <button onClick={() => navigate('/cliente/mis-citas')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver a Mis Citas
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Detalle de Cita</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Información completa de tu cita</p>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '28px', padding: '28px', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
        {/* Cabecera - SIN FOTO, solo ícono */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <div style={{
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FEF3E8, #FFF5F0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '3px solid #EC5B13',
            fontSize: '32px'
          }}>
            {cita.tipo === 'veterinario' ? '🩺' : '🧹'}
          </div>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#333333' }}>
              {cita.tipo === 'veterinario' ? 'Consulta veterinaria' : 'Servicio de cuidado'}
            </h2>
            <p style={{ fontSize: '14px', color: '#666666' }}>{cita.profesionalNombre}</p>
          </div>
        </div>

        {/* ✅ SECCIÓN DE DIAGNÓSTICO (solo para citas completadas) */}
        {esCompletada && diagnostico && (
          <div style={{
            background: '#F1F8E9',
            borderRadius: '20px',
            padding: '20px',
            marginBottom: '24px',
            borderLeft: '4px solid #4CAF50'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📋</span> Diagnóstico médico
            </h3>

            <div style={{ marginBottom: '16px' }}>
              <p style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>📋 Diagnóstico</p>
              <p style={{ fontSize: '15px', fontWeight: '500', margin: 0, background: 'white', padding: '8px 12px', borderRadius: '12px' }}>
                {diagnostico.diagnostico}
              </p>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <p style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>💊 Tratamiento recomendado</p>
              <p style={{ fontSize: '15px', margin: 0, background: 'white', padding: '8px 12px', borderRadius: '12px' }}>
                {diagnostico.tratamiento}
              </p>
            </div>

            {diagnostico.medicamentos && diagnostico.medicamentos !== 'No especificados' && diagnostico.medicamentos !== 'Ninguno' && (
              <div style={{ marginBottom: '16px' }}>
                <p style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>💊 Medicamentos recetados</p>
                <p style={{ fontSize: '14px', margin: 0, background: 'white', padding: '8px 12px', borderRadius: '12px' }}>
                  {diagnostico.medicamentos}
                </p>
              </div>
            )}

            {diagnostico.notas && (
              <div>
                <p style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}>📝 Notas del veterinario</p>
                <p style={{ fontSize: '14px', margin: 0, background: 'white', padding: '8px 12px', borderRadius: '12px' }}>
                  {diagnostico.notas}
                </p>
              </div>
            )}

            {diagnostico.veterinario && (
              <p style={{ fontSize: '11px', color: '#999', marginTop: '12px' }}>
                👨‍⚕️ Veterinario: {diagnostico.veterinario}
              </p>
            )}
          </div>
        )}

        {/* Información */}
        <div style={{ backgroundColor: '#FEF3E8', borderRadius: '20px', padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '12px', color: '#666666' }}>📅 Fecha</span>
              <p style={{ fontWeight: '500', marginTop: '4px' }}>{formatFecha(cita.fecha)}</p>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: '#666666' }}>⏰ Hora</span>
              <p style={{ fontWeight: '500', marginTop: '4px' }}>{cita.hora}</p>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: '#666666' }}>🐕 Mascota</span>
              <p style={{ fontWeight: '500', marginTop: '4px' }}>{cita.mascotaNombre}</p>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: '#666666' }}>💰 Precio</span>
              <p style={{ fontWeight: '500', color: '#EC5B13', marginTop: '4px' }}>{cita.profesionalPrecio}</p>
            </div>
          </div>
        </div>

        {/* Notas adicionales */}
        {cita.notas && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>📝 Notas adicionales</h3>
            <p style={{ fontSize: '14px', color: '#666666', backgroundColor: '#F9F9F9', padding: '16px', borderRadius: '16px', lineHeight: '1.5' }}>
              {cita.notas}
            </p>
          </div>
        )}

        {/* Estado de la cita */}
        <div style={{
          padding: '16px',
          backgroundColor: estadoConfig.bg,
          borderRadius: '16px',
          marginBottom: '24px',
          borderLeft: `4px solid ${estadoConfig.color}`
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ fontSize: '20px' }}>{estadoConfig.icon}</span>
            <h3 style={{ fontSize: '14px', fontWeight: '600', margin: 0, color: estadoConfig.color }}>
              Estado: {estadoConfig.label}
            </h3>
          </div>
          <p style={{ fontSize: '13px', color: estadoConfig.color, margin: 0 }}>
            {estadoConfig.mensaje}
          </p>
        </div>

        {/* Botones de acción */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/cliente/mis-citas')}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '40px',
              border: '1px solid #E0E0E0',
              backgroundColor: 'transparent',
              color: '#666666',
              cursor: 'pointer',
              fontWeight: '500',
              minWidth: '140px'
            }}
          >
            Volver
          </button>

          {puedeCancelar && !esCompletada && !esCancelada && (
            <button
              onClick={cancelarCita}
              disabled={cancelando}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '40px',
                border: 'none',
                backgroundColor: cancelando ? '#FF8A80' : '#F44336',
                color: '#FFFFFF',
                cursor: cancelando ? 'not-allowed' : 'pointer',
                fontWeight: '500',
                minWidth: '140px',
                opacity: cancelando ? 0.7 : 1
              }}
              onMouseEnter={(e) => {
                if (!cancelando) e.target.style.backgroundColor = '#D32F2F'
              }}
              onMouseLeave={(e) => {
                if (!cancelando) e.target.style.backgroundColor = '#F44336'
              }}
            >
              {cancelando ? 'Cancelando...' : 'Cancelar cita'}
            </button>
          )}

          {esCompletada && (
            <button
              onClick={() => navigate('/cliente/agendar-cita')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '40px',
                border: 'none',
                backgroundColor: '#4CAF50',
                color: '#FFFFFF',
                cursor: 'pointer',
                fontWeight: '500',
                minWidth: '140px'
              }}
            >
              Agendar nueva cita
            </button>
          )}

          {!esCompletada && !esCancelada && (
            <button
              onClick={() => navigate('/cliente/agendar-cita')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '40px',
                border: 'none',
                backgroundColor: '#EC5B13',
                color: '#FFFFFF',
                cursor: 'pointer',
                fontWeight: '500',
                minWidth: '140px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#D44F0F'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#EC5B13'}
            >
              Agendar nueva cita
            </button>
          )}
        </div>
      </div>
    </>
  )
}

export default DetalleCita