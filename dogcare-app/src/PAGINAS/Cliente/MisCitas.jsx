// src/PAGINAS/Cliente/MisCitas.jsx
import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../utils/api'
import Chat from '../../components/Chat.jsx'

const MisCitas = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('proximas')
  const [selectedCita, setSelectedCita] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('')
  const [showCalificacionModal, setShowCalificacionModal] = useState(false)
  const [citasProximas, setCitasProximas] = useState([])
  const [citasHistorial, setCitasHistorial] = useState([])
  const [citasCompletadas, setCitasCompletadas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('todos')
  const [showChat, setShowChat] = useState(false)
  const [chatWith, setChatWith] = useState(null)

  const [calificacionData, setCalificacionData] = useState({
    calificacion: 5,
    comentario: '',
    enviando: false
  })

  useEffect(() => {
    const loadData = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }
      setUser(userData)
      await loadAppointments()
    }

    loadData()
  }, [])

  const refreshAppointments = async () => {
    await loadAppointments()
  }

  const loadAppointments = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/appointments')

      console.log('📡 Citas cargadas:', response)

      if (response.success && response.appointments) {
        const appointments = response.appointments

        let resenasMap = new Map()
        try {
          const resenasResponse = await api.get('/resenas/mis-calificaciones')
          if (resenasResponse.success && resenasResponse.resenas) {
            resenasResponse.resenas.forEach(r => {
              resenasMap.set(r.appointment_id, true)
            })
          }
        } catch (e) {
          console.log('No se pudieron cargar las reseñas:', e)
        }

        const formattedAppointments = appointments.map(apt => {
          let estadoPago = 'pendiente'
          if (apt.status === 'cancelada') {
            estadoPago = apt.reembolsado ? 'reembolsado' : 'cancelado'
          } else if (apt.status === 'completada') {
            estadoPago = 'pagado'
          } else if (apt.status === 'pendiente') {
            estadoPago = 'pendiente'
          }

          const monto = apt.service_type === 'veterinaria' ? 45000 : 35000

          return {
            id: apt.id,
            mascotaNombre: apt.pet_name || 'Mascota',
            mascotaId: apt.pet_id,
            profesionalNombre: apt.service_type === 'veterinaria' ? apt.veterinario_nombre || 'Veterinario' : 'Cuidador',
            profesionalId: apt.veterinario_id,
            tipo: apt.service_type === 'veterinaria' ? 'veterinario' : 'cuidador',
            fecha: apt.appointment_date,
            fechaObj: new Date(apt.appointment_date),
            hora: new Date(apt.appointment_date).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
            estado: apt.status,
            estadoPago: estadoPago,
            monto: monto,
            notas: apt.notes || '',
            createdAt: apt.created_at,
            calificada: resenasMap.has(apt.id) || false,
            reembolsado: apt.reembolsado || false
          }
        })

        const hoy = new Date()
        hoy.setHours(0, 0, 0, 0)

        const proximas = formattedAppointments.filter(c =>
          c.estado === 'pendiente' || (c.estado === 'confirmada' && c.fechaObj >= hoy)
        )

        const completadas = formattedAppointments.filter(c => c.estado === 'completada')
        const historial = formattedAppointments.filter(c => c.estado === 'cancelada')

        setCitasProximas(proximas)
        setCitasCompletadas(completadas)
        setCitasHistorial(historial)

        console.log(`📊 Estadísticas: Próximas: ${proximas.length}, Completadas: ${completadas.length}, Historial: ${historial.length}`)
      } else {
        setCitasProximas([])
        setCitasCompletadas([])
        setCitasHistorial([])
      }
    } catch (error) {
      console.error('❌ Error cargando citas:', error)
      setError(error.message || 'Error al cargar las citas')
    } finally {
      setLoading(false)
    }
  }

  const handleAction = (cita, action) => {
    setSelectedCita(cita)
    setModalType(action)
    setShowModal(true)
  }

  const handleVerDetalle = (cita) => {
    navigate(`/cliente/detalle-cita/${cita.id}`)
  }

  const abrirModalCalificacion = (cita) => {
    setSelectedCita(cita)
    setCalificacionData({ calificacion: 5, comentario: '', enviando: false })
    setShowCalificacionModal(true)
  }

  const enviarCalificacion = async () => {
    setCalificacionData(prev => ({ ...prev, enviando: true }))

    try {
      const response = await api.post('/resenas', {
        appointment_id: selectedCita.id,
        veterinario_id: selectedCita.profesionalId,
        calificacion: calificacionData.calificacion,
        comentario: calificacionData.comentario
      })

      if (response.success) {
        alert('⭐ ¡Gracias por calificar la cita!')
        setShowCalificacionModal(false)
        await refreshAppointments()
      } else {
        alert(response.error || 'Error al guardar la calificación')
      }
    } catch (error) {
      console.error('❌ Error:', error)
      alert('Error al guardar la calificación')
    } finally {
      setCalificacionData(prev => ({ ...prev, enviando: false }))
    }
  }

  const eliminarCitaPermanentemente = async (cita) => {
    if (window.confirm(`¿Estás seguro de eliminar permanentemente la cita de ${cita.mascotaNombre}? Esta acción no se puede deshacer.`)) {
      try {
        const response = await api.delete(`/appointments/${cita.id}/permanent`)

        if (response.success) {
          alert('✅ Cita eliminada permanentemente')
          await refreshAppointments()
        } else {
          alert(response.error || 'Error al eliminar la cita')
        }
      } catch (error) {
        console.error('❌ Error eliminando cita:', error)
        alert(error.message || 'Error al eliminar la cita')
      }
    }
  }

  const confirmAction = async () => {
    if (modalType === 'cancelar' && selectedCita) {
      try {
        const response = await api.put(`/appointments/${selectedCita.id}/status`, { status: 'cancelada' })

        if (response.success) {
          alert('Cita cancelada exitosamente')
          await refreshAppointments()
        } else {
          alert(response.error || 'Error al cancelar la cita')
        }
      } catch (error) {
        console.error('❌ Error cancelando cita:', error)
        alert(error.message || 'Error al cancelar la cita')
      }
    } else if (modalType === 'reprogramar') {
      navigate(`/cliente/agendar-cita?reprogramar=${selectedCita.id}`)
    }

    setShowModal(false)
  }

  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'confirmada':
        return { text: 'Confirmada', style: { backgroundColor: '#E8F5E9', color: '#2E7D32' } }
      case 'pendiente':
        return { text: 'Pendiente', style: { backgroundColor: '#FEF3E8', color: '#EC5B13' } }
      case 'cancelada':
        return { text: 'Cancelada', style: { backgroundColor: '#FFEBEE', color: '#C62828' } }
      case 'completada':
        return { text: 'Completada', style: { backgroundColor: '#E3F2FD', color: '#1565C0' } }
      default:
        return { text: 'Pendiente', style: { backgroundColor: '#FEF3E8', color: '#EC5B13' } }
    }
  }

  const getPagoBadge = (estadoPago) => {
    switch (estadoPago) {
      case 'pagado':
        return { text: '✅ Pagado', style: { backgroundColor: '#E8F5E9', color: '#4CAF50' } }
      case 'pendiente':
        return { text: '⏳ Pendiente', style: { backgroundColor: '#FFF3E0', color: '#FF9800' } }
      case 'cancelado':
        return { text: '❌ Cancelado', style: { backgroundColor: '#FFEBEE', color: '#F44336' } }
      case 'reembolsado':
        return { text: '🔄 Reembolsado', style: { backgroundColor: '#E3F2FD', color: '#2196F3' } }
      default:
        return { text: '⏳ Pendiente', style: { backgroundColor: '#FFF3E0', color: '#FF9800' } }
    }
  }

  const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'Fecha no disponible'
    const fecha = new Date(fechaISO)
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  const filtrarPorTipo = (citas) => {
    if (filtroTipo === 'todos') return citas
    if (filtroTipo === 'veterinario') return citas.filter(c => c.tipo === 'veterinario')
    if (filtroTipo === 'cuidador') return citas.filter(c => c.tipo === 'cuidador')
    return citas
  }

  const getCitasParaMostrar = () => {
    let citas = []
    if (activeTab === 'proximas') citas = citasProximas
    else if (activeTab === 'completadas') citas = citasCompletadas
    else citas = citasHistorial
    return filtrarPorTipo(citas)
  }

  const getContadorPorTipo = (tab, tipo) => {
    let citas = []
    if (tab === 'proximas') citas = citasProximas
    else if (tab === 'completadas') citas = citasCompletadas
    else citas = citasHistorial

    if (tipo === 'todos') return citas.length
    if (tipo === 'veterinario') return citas.filter(c => c.tipo === 'veterinario').length
    if (tipo === 'cuidador') return citas.filter(c => c.tipo === 'cuidador').length
    return 0
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div style={{
          width: '50px',
          height: '50px',
          margin: '0 auto 20px',
          border: '3px solid #F3F3F3',
          borderTop: '3px solid #EC5B13',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ color: '#666' }}>Cargando tus citas...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/cliente/dashboard')} style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        background: 'rgba(236,91,19,0.1)',
        border: 'none',
        color: '#EC5B13',
        fontSize: '14px',
        fontWeight: '500',
        cursor: 'pointer',
        marginBottom: '20px',
        padding: '10px 20px',
        borderRadius: '30px'
      }}>
        <span>←</span> Volver al Dashboard
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Mis Citas</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Gestiona tus citas con veterinarios y cuidadores</p>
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

      {/* Filtros por tipo de cita */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setFiltroTipo('todos')}
          style={{
            padding: '8px 20px',
            borderRadius: '30px',
            border: filtroTipo === 'todos' ? 'none' : '1px solid #E0E0E0',
            background: filtroTipo === 'todos' ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : 'transparent',
            color: filtroTipo === 'todos' ? 'white' : '#666',
            cursor: 'pointer',
            fontWeight: filtroTipo === 'todos' ? '600' : '400'
          }}
        >
          📋 Todas
          <span style={{
            marginLeft: '8px',
            background: filtroTipo === 'todos' ? 'rgba(255,255,255,0.2)' : '#FEF3E8',
            padding: '2px 6px',
            borderRadius: '20px',
            fontSize: '11px'
          }}>
            {getContadorPorTipo(activeTab, 'todos')}
          </span>
        </button>
        <button
          onClick={() => setFiltroTipo('veterinario')}
          style={{
            padding: '8px 20px',
            borderRadius: '30px',
            border: filtroTipo === 'veterinario' ? 'none' : '1px solid #E0E0E0',
            background: filtroTipo === 'veterinario' ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : 'transparent',
            color: filtroTipo === 'veterinario' ? 'white' : '#666',
            cursor: 'pointer',
            fontWeight: filtroTipo === 'veterinario' ? '600' : '400'
          }}
        >
          🩺 Veterinarias
          <span style={{
            marginLeft: '8px',
            background: filtroTipo === 'veterinario' ? 'rgba(255,255,255,0.2)' : '#FEF3E8',
            padding: '2px 6px',
            borderRadius: '20px',
            fontSize: '11px'
          }}>
            {getContadorPorTipo(activeTab, 'veterinario')}
          </span>
        </button>
        <button
          onClick={() => setFiltroTipo('cuidador')}
          style={{
            padding: '8px 20px',
            borderRadius: '30px',
            border: filtroTipo === 'cuidador' ? 'none' : '1px solid #E0E0E0',
            background: filtroTipo === 'cuidador' ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : 'transparent',
            color: filtroTipo === 'cuidador' ? 'white' : '#666',
            cursor: 'pointer',
            fontWeight: filtroTipo === 'cuidador' ? '600' : '400'
          }}
        >
          🧹 Cuidado
          <span style={{
            marginLeft: '8px',
            background: filtroTipo === 'cuidador' ? 'rgba(255,255,255,0.2)' : '#FEF3E8',
            padding: '2px 6px',
            borderRadius: '20px',
            fontSize: '11px'
          }}>
            {getContadorPorTipo(activeTab, 'cuidador')}
          </span>
        </button>
      </div>

      {/* Pestañas de estado */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '2px solid #F0F0F0', marginBottom: '24px', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('proximas')} style={{
          padding: '12px 24px',
          background: 'none',
          border: 'none',
          fontSize: '16px',
          fontWeight: activeTab === 'proximas' ? '600' : '500',
          color: activeTab === 'proximas' ? '#EC5B13' : '#666666',
          cursor: 'pointer',
          position: 'relative'
        }}>
          📅 Próximas citas
          <span style={{ backgroundColor: '#EC5B13', color: 'white', padding: '2px 8px', borderRadius: '20px', fontSize: '12px', marginLeft: '8px' }}>{getContadorPorTipo('proximas', 'todos')}</span>
          {activeTab === 'proximas' && <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#EC5B13' }} />}
        </button>
        <button onClick={() => setActiveTab('completadas')} style={{
          padding: '12px 24px',
          background: 'none',
          border: 'none',
          fontSize: '16px',
          fontWeight: activeTab === 'completadas' ? '600' : '500',
          color: activeTab === 'completadas' ? '#EC5B13' : '#666666',
          cursor: 'pointer',
          position: 'relative'
        }}>
          ✅ Completadas
          <span style={{ backgroundColor: '#4CAF50', color: 'white', padding: '2px 8px', borderRadius: '20px', fontSize: '12px', marginLeft: '8px' }}>{getContadorPorTipo('completadas', 'todos')}</span>
          {activeTab === 'completadas' && <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#4CAF50' }} />}
        </button>
        <button onClick={() => setActiveTab('historial')} style={{
          padding: '12px 24px',
          background: 'none',
          border: 'none',
          fontSize: '16px',
          fontWeight: activeTab === 'historial' ? '600' : '500',
          color: activeTab === 'historial' ? '#EC5B13' : '#666666',
          cursor: 'pointer',
          position: 'relative'
        }}>
          📋 Historial
          <span style={{ backgroundColor: '#EC5B13', color: 'white', padding: '2px 8px', borderRadius: '20px', fontSize: '12px', marginLeft: '8px' }}>{getContadorPorTipo('historial', 'todos')}</span>
          {activeTab === 'historial' && <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#EC5B13' }} />}
        </button>
      </div>

      {/* Lista de citas */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {getCitasParaMostrar().length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '24px' }}>
            <span style={{ fontSize: '64px' }}>
              {filtroTipo === 'veterinario' ? '🩺' : filtroTipo === 'cuidador' ? '🧹' : '📅'}
            </span>
            <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>
              {activeTab === 'proximas' && `No tienes ${filtroTipo === 'todos' ? '' : filtroTipo === 'veterinario' ? 'citas veterinarias' : 'citas de cuidado'} programadas`}
              {activeTab === 'completadas' && `No tienes ${filtroTipo === 'todos' ? '' : filtroTipo === 'veterinario' ? 'citas veterinarias' : 'citas de cuidado'} completadas aún`}
              {activeTab === 'historial' && `No hay ${filtroTipo === 'todos' ? '' : filtroTipo === 'veterinario' ? 'citas veterinarias' : 'citas de cuidado'} en el historial`}
            </p>
            {activeTab === 'proximas' && (
              <Link to="/cliente/agendar-cita" style={{ display: 'inline-block', marginTop: '12px', color: '#EC5B13', textDecoration: 'none' }}>Agendar una cita →</Link>
            )}
          </div>
        ) : (
          getCitasParaMostrar().map((cita) => {
            const estado = getEstadoBadge(cita.estado)
            const pago = getPagoBadge(cita.estadoPago)
            return (
              <div key={cita.id} style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '24px',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                borderLeft: `6px solid ${cita.estado === 'cancelada' ? '#F44336' :
                  cita.estado === 'completada' ? '#4CAF50' :
                    cita.estado === 'confirmada' ? '#2196F3' : '#EC5B13'
                  }`,
                opacity: cita.estado === 'cancelada' ? 0.7 : 1
              }}>
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                      <div style={{ backgroundColor: '#FEF3E8', borderRadius: '12px', padding: '8px 12px', textAlign: 'center', minWidth: '80px' }}>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#EC5B13' }}>{formatFecha(cita.fecha).split(' ')[0]}</div>
                        <div style={{ fontSize: '10px', color: '#666666' }}>{cita.hora}</div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ fontSize: '20px' }}>{cita.tipo === 'veterinario' ? '🩺' : '🧹'}</span>
                          <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#333333', margin: 0 }}>
                            {cita.tipo === 'veterinario' ? 'Consulta veterinaria' : 'Servicio de cuidado'}
                          </h3>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px' }}>
                          <span style={{
                            ...estado.style,
                            padding: '4px 12px',
                            borderRadius: '30px',
                            fontSize: '11px',
                            fontWeight: '500',
                            display: 'inline-block'
                          }}>
                            {estado.text}
                          </span>
                          <span style={{
                            ...pago.style,
                            padding: '4px 12px',
                            borderRadius: '30px',
                            fontSize: '11px',
                            fontWeight: '500',
                            display: 'inline-block'
                          }}>
                            {pago.text}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', color: '#666' }}>Monto</div>
                      <div style={{ fontSize: '20px', fontWeight: '700', color: '#EC5B13' }}>{formatCOP(cita.monto)}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: '#666666', marginBottom: '12px' }}>
                    <span>🐕 {cita.mascotaNombre}</span>
                    <span>{cita.tipo === 'veterinario' ? '👨‍⚕️' : '🧹'} {cita.profesionalNombre}</span>
                  </div>

                  {cita.notas && <p style={{ fontSize: '12px', color: '#EC5B13', marginBottom: '12px' }}>📌 {cita.notas}</p>}

                  <div style={{ marginTop: '12px', borderTop: '1px solid #F0F0F0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <button onClick={() => handleVerDetalle(cita)} style={{
                      color: '#EC5B13',
                      background: 'none',
                      border: 'none',
                      fontSize: '13px',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}>
                      Ver detalles completos →
                    </button>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      {/* ✅ BOTÓN DE CHAT */}
                      <button
                        onClick={() => {
                          setChatWith({
                            id: cita.profesionalId,
                            name: cita.profesionalNombre,
                            role: cita.tipo
                          })
                          setShowChat(true)
                        }}
                        style={{
                          backgroundColor: 'transparent',
                          color: '#4CAF50',
                          border: '1px solid #4CAF50',
                          padding: '6px 16px',
                          borderRadius: '30px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        💬 Chatear
                      </button>

                      {activeTab === 'proximas' && cita.estado !== 'cancelada' && cita.estado !== 'completada' && (
                        <>
                          <button
                            onClick={() => handleAction(cita, 'cancelar')}
                            style={{
                              backgroundColor: 'transparent',
                              color: '#F44336',
                              border: '1px solid #F44336',
                              padding: '6px 16px',
                              borderRadius: '30px',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={() => handleAction(cita, 'reprogramar')}
                            style={{
                              backgroundColor: '#EC5B13',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '6px 16px',
                              borderRadius: '30px',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            Reprogramar
                          </button>
                        </>
                      )}

                      {activeTab === 'completadas' && !cita.calificada && (
                        <button
                          onClick={() => abrirModalCalificacion(cita)}
                          style={{
                            backgroundColor: '#FFB800',
                            color: '#333',
                            border: 'none',
                            padding: '6px 16px',
                            borderRadius: '30px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontWeight: '500'
                          }}
                        >
                          <span>⭐</span> Calificar
                        </button>
                      )}

                      {activeTab === 'completadas' && cita.calificada && (
                        <span style={{
                          backgroundColor: '#E8F5E9',
                          color: '#4CAF50',
                          padding: '6px 16px',
                          borderRadius: '30px',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <span>⭐</span> Ya calificaste
                        </span>
                      )}

                      {activeTab === 'historial' && cita.estado === 'cancelada' && (
                        <button
                          onClick={() => eliminarCitaPermanentemente(cita)}
                          style={{
                            backgroundColor: '#F44336',
                            color: 'white',
                            border: 'none',
                            padding: '6px 16px',
                            borderRadius: '30px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <span>🗑️</span> Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {activeTab === 'proximas' && (
        <div style={{ textAlign: 'center', marginTop: '32px' }}>
          <Link to="/cliente/agendar-cita" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: '#EC5B13',
            color: '#FFFFFF',
            padding: '14px 32px',
            borderRadius: '40px',
            textDecoration: 'none',
            fontWeight: '600',
            fontSize: '15px',
            boxShadow: '0 4px 12px rgba(236,91,19,0.3)'
          }}>
            <span style={{ fontSize: '20px' }}>+</span> Agendar nueva cita
          </Link>
        </div>
      )}

      {/* Modal de cancelar/reprogramar */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '24px', padding: '28px', maxWidth: '400px', width: '90%', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>{modalType === 'cancelar' ? '❓' : '🔄'}</div>
            <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '12px' }}>
              {modalType === 'cancelar' ? 'Cancelar cita' : 'Reprogramar cita'}
            </h3>
            <p style={{ fontSize: '14px', color: '#666666', marginBottom: '24px' }}>
              {modalType === 'cancelar'
                ? `¿Estás seguro que deseas cancelar la cita de ${selectedCita?.mascotaNombre} el ${formatFecha(selectedCita?.fecha)} a las ${selectedCita?.hora}?`
                : `¿Deseas reprogramar la cita de ${selectedCita?.mascotaNombre} el ${formatFecha(selectedCita?.fecha)} a las ${selectedCita?.hora}?`}
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '40px',
                  border: '1px solid #E0E0E0',
                  backgroundColor: 'transparent',
                  color: '#666666',
                  cursor: 'pointer'
                }}
              >
                No, volver
              </button>
              <button
                onClick={confirmAction}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '40px',
                  border: 'none',
                  backgroundColor: modalType === 'cancelar' ? '#F44336' : '#EC5B13',
                  color: '#FFFFFF',
                  cursor: 'pointer'
                }}
              >
                {modalType === 'cancelar' ? 'Sí, cancelar' : 'Sí, reprogramar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de calificación */}
      {showCalificacionModal && selectedCita && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1001
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '24px',
            padding: '28px',
            maxWidth: '500px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>⭐ Calificar cita</h2>
              <button onClick={() => setShowCalificacionModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
                Cita con: <strong>{selectedCita.profesionalNombre}</strong>
              </p>
              <p style={{ fontSize: '12px', color: '#999' }}>
                {formatFecha(selectedCita.fecha)} - {selectedCita.hora}
              </p>
              <p style={{ fontSize: '12px', color: '#999' }}>
                Mascota: {selectedCita.mascotaNombre}
              </p>
              <p style={{ fontSize: '12px', color: '#EC5B13' }}>
                Monto: {formatCOP(selectedCita.monto)}
              </p>
            </div>

            <div style={{ marginBottom: '24px', textAlign: 'center' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px' }}>
                Tu calificación
              </label>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setCalificacionData(prev => ({ ...prev, calificacion: star }))}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '32px',
                      cursor: 'pointer',
                      color: star <= calificacionData.calificacion ? '#FFB800' : '#E0E0E0',
                      transition: 'transform 0.2s'
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                Tu comentario (opcional)
              </label>
              <textarea
                rows="4"
                value={calificacionData.comentario}
                onChange={(e) => setCalificacionData(prev => ({ ...prev, comentario: e.target.value }))}
                placeholder="¿Cómo fue tu experiencia? Cuéntanos..."
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '16px',
                  border: '1px solid #E0E0E0',
                  fontSize: '14px',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowCalificacionModal(false)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '40px',
                  border: '1px solid #E0E0E0',
                  background: 'transparent',
                  cursor: 'pointer'
                }}
              >
                Cancelar
              </button>
              <button
                onClick={enviarCalificacion}
                disabled={calificacionData.enviando}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '40px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                  color: 'white',
                  cursor: calificacionData.enviando ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  opacity: calificacionData.enviando ? 0.7 : 1
                }}
              >
                {calificacionData.enviando ? 'Enviando...' : '⭐ Enviar calificación'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Chat */}
      {showChat && chatWith && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000
        }}>
          <Chat
            userId={user?.id}
            otherUserId={chatWith.id}
            otherName={chatWith.name}
            otherRole={chatWith.role === 'veterinario' ? 'Veterinario' : 'Cuidador'}
            onClose={() => setShowChat(false)}
          />
        </div>
      )}
    </>
  )
}

export default MisCitas