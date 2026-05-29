// src/PAGINAS/Veterinario/AgendaVeterinaria.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { vetApi } from '../../utils/api'
import Chat from '../../components/Chat'

const AgendaVeterinaria = () => {
  const navigate = useNavigate()
  const [view, setView] = useState('day')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [user, setUser] = useState(null)
  const [citas, setCitas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [chatAbierto, setChatAbierto] = useState(null)

  useEffect(() => {
    const loadAgenda = async () => {
      const userData = api.getCurrentUser()
      const userRole = api.getCurrentRole()

      if (!userData) {
        navigate('/login')
        return
      }

      if (userRole !== 'veterinario') {
        navigate('/')
        return
      }

      setUser(userData)
      await cargarCitas()
    }

    loadAgenda()
  }, [selectedDate, view])

  const cargarCitas = async () => {
    setLoading(true)
    setError('')

    try {
      let fechaInicio, fechaFin

      if (view === 'day') {
        fechaInicio = selectedDate.toISOString().split('T')[0]
        fechaFin = fechaInicio
      } else if (view === 'week') {
        const startOfWeek = new Date(selectedDate)
        const day = startOfWeek.getDay()
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1)
        startOfWeek.setDate(diff)
        fechaInicio = startOfWeek.toISOString().split('T')[0]

        const endOfWeek = new Date(startOfWeek)
        endOfWeek.setDate(startOfWeek.getDate() + 6)
        fechaFin = endOfWeek.toISOString().split('T')[0]
      } else {
        const startOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
        const endOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0)
        fechaInicio = startOfMonth.toISOString().split('T')[0]
        fechaFin = endOfMonth.toISOString().split('T')[0]
      }

      console.log(`📅 Cargando citas desde: ${fechaInicio} hasta: ${fechaFin}`)

      const response = await vetApi.get(`/citas?fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}`)

      console.log('📡 Respuesta citas:', response)

      if (response.success && response.citas) {
        const citasConClienteId = response.citas.map(cita => ({
          ...cita,
          clienteId: cita.clienteId || cita.owner_id || cita.cliente_id || cita.user_id || 0
        }))
        setCitas(citasConClienteId)
        console.log(`✅ Cargadas ${citasConClienteId.length} citas`)
      } else {
        setCitas([])
      }
    } catch (error) {
      console.error('❌ Error cargando citas:', error)
      setCitas([])
    } finally {
      setLoading(false)
    }
  }

  const horasDisponibles = [
    '08:00', '09:00', '10:00', '11:00', '12:00',
    '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
  ]

  const getCitaByHoraAndDate = (fecha, hora) => {
    const fechaStr = fecha.toISOString().split('T')[0]
    return citas.find(c => c.fecha === fechaStr && c.hora === hora)
  }

  const cambiarFecha = (direccion) => {
    const nuevaFecha = new Date(selectedDate)
    if (view === 'day') {
      nuevaFecha.setDate(nuevaFecha.getDate() + direccion)
    } else if (view === 'week') {
      nuevaFecha.setDate(nuevaFecha.getDate() + (direccion * 7))
    } else {
      nuevaFecha.setMonth(nuevaFecha.getMonth() + direccion)
    }
    setSelectedDate(nuevaFecha)
  }

  const formatearFecha = (fecha) => {
    return fecha.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  }

  const formatearFechaCorta = (fecha) => {
    return fecha.toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-')
  }

  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'completada':
        return { text: '✅ Completada', style: { backgroundColor: '#E8F5E9', color: '#2E7D32', borderColor: '#4CAF50' } }
      case 'confirmada':
        return { text: '✓ Confirmada', style: { backgroundColor: '#E3F2FD', color: '#1565C0', borderColor: '#2196F3' } }
      case 'pendiente':
        return { text: '⏳ Pendiente', style: { backgroundColor: '#FEF3E8', color: '#EC5B13', borderColor: '#FF9800' } }
      case 'cancelada':
        return { text: '✗ Cancelada', style: { backgroundColor: '#FFEBEE', color: '#C62828', borderColor: '#F44336' } }
      default:
        return { text: '📋 Pendiente', style: { backgroundColor: '#FEF3E8', color: '#EC5B13', borderColor: '#FF9800' } }
    }
  }

  // Función para abrir el chat con validación
  const abrirChat = (cita) => {
    // Buscar el ID del cliente de varias formas posibles
    const clienteId = cita.clienteId || cita.owner_id || cita.cliente_id || cita.user_id || cita.ownerId;
    const clienteNombre = cita.cliente || cita.owner_name || cita.cliente_nombre || 'Cliente';

    console.log('🔍 Abriendo chat con:', {
      clienteId,
      clienteNombre,
      citaCompleta: cita
    });

    if (!clienteId || clienteId === 0 || clienteId === 'undefined') {
      console.error('❌ No se pudo obtener el ID del cliente para la cita:', cita);
      alert('No se puede abrir el chat: ID del cliente no encontrado');
      return;
    }

    if (!user?.id) {
      console.error('❌ No se pudo obtener el ID del veterinario');
      alert('No se puede abrir el chat: ID del veterinario no encontrado');
      return;
    }

    setChatAbierto({
      userId: user.id,
      otherUserId: clienteId,
      otherName: clienteNombre,
      otherRole: 'cliente'
    });
  };

  const renderDayView = () => {
    const fechaStr = selectedDate.toISOString().split('T')[0]
    const citasDelDia = citas.filter(c => c.fecha === fechaStr)
    const totalCitas = citasDelDia.length
    const horasLibres = horasDisponibles.length - totalCitas
    const urgencias = citasDelDia.filter(c => c.estado === 'urgencia').length
    const completadas = citasDelDia.filter(c => c.estado === 'completada').length

    return (
      <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '28px' }}>📅</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#EC5B13', margin: '8px 0 0 0' }}>{totalCitas}</p>
            <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Citas programadas</p>
          </div>
          <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '28px' }}>⏰</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50', margin: '8px 0 0 0' }}>{horasLibres}</p>
            <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Horarios libres</p>
          </div>
          <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '28px' }}>✅</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50', margin: '8px 0 0 0' }}>{completadas}</p>
            <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Citas completadas</p>
          </div>
          <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '28px' }}>🚨</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#F44336', margin: '8px 0 0 0' }}>{urgencias}</p>
            <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Urgencias</p>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '28px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <div style={{ padding: '16px 24px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>📋 Agenda del día</h2>
              <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>{formatearFecha(selectedDate)}</p>
            </div>
            <button
              onClick={() => navigate('/veterinario/nueva-cita', { state: { fecha: formatearFechaCorta(selectedDate) } })}
              style={{ padding: '10px 20px', borderRadius: '30px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <span>+</span> Nueva cita
            </button>
          </div>

          <div>
            {horasDisponibles.map(hora => {
              const cita = getCitaByHoraAndDate(selectedDate, hora)
              const tieneCita = !!cita
              const esUrgencia = cita?.estado === 'urgencia'
              const esCompletada = cita?.estado === 'completada'
              const estadoBadge = cita ? getEstadoBadge(cita.estado) : null

              return (
                <div key={hora} style={{
                  display: 'flex',
                  borderBottom: '1px solid #F0F0F0',
                  transition: 'all 0.2s',
                  background: tieneCita ? (esUrgencia ? '#FFF5F5' : esCompletada ? '#F1F8E9' : 'white') : 'white',
                  opacity: esCompletada ? 0.8 : 1
                }}>
                  <div style={{ width: '100px', padding: '16px 20px', background: '#FAFAFA', borderRight: '1px solid #F0F0F0', fontWeight: '600', color: '#333' }}>{hora}</div>
                  <div style={{ flex: 1, padding: '12px 20px' }}>
                    {tieneCita ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>{cita.mascota}</h3>
                            {esUrgencia && <span style={{ background: '#F44336', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '10px' }}>Urgencia</span>}
                            <span style={{ ...estadoBadge.style, padding: '2px 8px', borderRadius: '12px', fontSize: '10px' }}>
                              {estadoBadge.text}
                            </span>
                          </div>
                          <p style={{ fontSize: '13px', color: '#666', margin: '6px 0 0 0' }}>
                            Dueño: {cita.cliente} • Tel: {cita.telefono || 'No registrado'}
                          </p>
                          {cita.notas && (
                            <p style={{ fontSize: '12px', color: '#999', margin: '4px 0 0 0' }}>
                              Notas: {cita.notas}
                            </p>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {!esCompletada && (
                            <button
                              onClick={() => navigate(`/veterinario/nuevo-diagnostico/${cita.mascotaId}`, { state: { citaId: cita.id } })}
                              style={{ padding: '6px 16px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '12px' }}
                            >
                              Atender
                            </button>
                          )}
                          {esCompletada && (
                            <button
                              onClick={() => navigate(`/veterinario/perfil-mascota/${cita.mascotaId}`)}
                              style={{ padding: '6px 16px', borderRadius: '30px', border: '1px solid #4CAF50', background: 'transparent', color: '#4CAF50', cursor: 'pointer', fontSize: '12px' }}
                            >
                              Ver historial
                            </button>
                          )}
                          <button
                            onClick={() => abrirChat(cita)}
                            style={{ padding: '6px 16px', borderRadius: '30px', border: '1px solid #2196F3', background: 'transparent', color: '#2196F3', cursor: 'pointer', fontSize: '12px' }}
                          >
                            💬 Chat
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <span style={{ fontSize: '14px', color: '#999' }}>Disponible</span>
                        <button
                          onClick={() => navigate('/veterinario/nueva-cita', { state: { fecha: formatearFechaCorta(selectedDate), hora: hora } })}
                          style={{ padding: '6px 20px', borderRadius: '30px', border: '1px solid #4CAF50', background: 'transparent', color: '#4CAF50', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          <span>+</span> Agendar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </>
    )
  }

  const renderWeekView = () => {
    const startOfWeek = new Date(selectedDate)
    const day = startOfWeek.getDay()
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1)
    startOfWeek.setDate(diff)

    const weekDays = []
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(startOfWeek)
      dayDate.setDate(startOfWeek.getDate() + i)
      weekDays.push(dayDate)
    }

    return (
      <div style={{ background: 'white', borderRadius: '28px', overflowX: 'auto', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <div style={{ minWidth: '800px' }}>
          <div style={{ display: 'flex', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0' }}>
            <div style={{ width: '100px', padding: '16px', fontWeight: '600', color: '#EC5B13', textAlign: 'center' }}>Hora</div>
            {weekDays.map((day, idx) => (
              <div key={idx} style={{ flex: 1, padding: '16px', textAlign: 'center', borderLeft: '1px solid #F0F0F0' }}>
                <div style={{ fontWeight: '700' }}>{day.toLocaleDateString('es-ES', { weekday: 'short' })}</div>
                <div style={{ fontSize: '12px', color: '#666' }}>{day.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</div>
              </div>
            ))}
          </div>

          {horasDisponibles.map(hora => (
            <div key={hora} style={{ display: 'flex', borderBottom: '1px solid #F0F0F0' }}>
              <div style={{ width: '100px', padding: '16px', background: '#FAFAFA', borderRight: '1px solid #F0F0F0', fontWeight: '600', color: '#333', textAlign: 'center' }}>
                {hora}
              </div>
              {weekDays.map((day, idx) => {
                const cita = getCitaByHoraAndDate(day, hora)
                const tieneCita = !!cita
                const esCompletada = cita?.estado === 'completada'
                const estadoBadge = cita ? getEstadoBadge(cita.estado) : null

                return (
                  <div key={idx} style={{ flex: 1, padding: '8px', borderLeft: '1px solid #F0F0F0', background: tieneCita ? '#FEF3E8' : 'white', opacity: esCompletada ? 0.8 : 1 }}>
                    {tieneCita ? (
                      <div style={{ padding: '8px', borderRadius: '12px', background: 'white' }}>
                        <div style={{ fontWeight: '600', fontSize: '13px' }}>{cita.mascota}</div>
                        <div style={{ fontSize: '11px', color: '#666' }}>{cita.cliente}</div>
                        <div style={{ fontSize: '10px', ...estadoBadge.style, padding: '2px 4px', borderRadius: '8px', marginTop: '4px', display: 'inline-block' }}>
                          {estadoBadge.text}
                        </div>
                        <button
                          onClick={() => abrirChat(cita)}
                          style={{ marginTop: '8px', padding: '4px 12px', borderRadius: '20px', border: '1px solid #2196F3', background: 'transparent', color: '#2196F3', cursor: 'pointer', fontSize: '10px', width: '100%' }}
                        >
                          💬 Chat
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => navigate('/veterinario/nueva-cita', { state: { fecha: formatearFechaCorta(day), hora: hora } })}
                        style={{ width: '100%', padding: '8px', borderRadius: '12px', border: '1px dashed #ccc', background: 'transparent', cursor: 'pointer', fontSize: '11px', color: '#999' }}
                      >
                        + Agendar
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderMonthView = () => {
    const year = selectedDate.getFullYear()
    const month = selectedDate.getMonth()
    const firstDayOfMonth = new Date(year, month, 1)
    const lastDayOfMonth = new Date(year, month + 1, 0)
    const startDate = new Date(firstDayOfMonth)
    const startDayOfWeek = startDate.getDay()
    startDate.setDate(startDate.getDate() - startDayOfWeek)

    const weeks = []
    let currentDate = new Date(startDate)

    while (currentDate <= lastDayOfMonth || weeks.length < 6) {
      const week = []
      for (let i = 0; i < 7; i++) {
        week.push(new Date(currentDate))
        currentDate.setDate(currentDate.getDate() + 1)
      }
      weeks.push(week)
    }

    return (
      <div style={{ background: 'white', borderRadius: '28px', overflowX: 'auto', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <div style={{ minWidth: '700px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0' }}>
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((day, idx) => (
              <div key={idx} style={{ padding: '16px', textAlign: 'center', fontWeight: '700', color: '#EC5B13' }}>{day}</div>
            ))}
          </div>

          {weeks.map((week, weekIdx) => (
            <div key={weekIdx} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid #F0F0F0' }}>
              {week.map((day, dayIdx) => {
                const isCurrentMonth = day.getMonth() === month
                const fechaStr = day.toISOString().split('T')[0]
                const citasDelDia = citas.filter(c => c.fecha === fechaStr)

                return (
                  <div
                    key={dayIdx}
                    style={{
                      minHeight: '120px',
                      padding: '8px',
                      background: isCurrentMonth ? 'white' : '#FAFAFA',
                      borderRight: dayIdx < 6 ? '1px solid #F0F0F0' : 'none',
                      opacity: isCurrentMonth ? 1 : 0.5
                    }}
                  >
                    <div style={{ fontWeight: '600', marginBottom: '8px', color: isCurrentMonth ? '#333' : '#999' }}>
                      {day.getDate()}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {citasDelDia.slice(0, 2).map((cita, idx) => (
                        <div
                          key={idx}
                          style={{
                            fontSize: '10px',
                            padding: '4px 6px',
                            borderRadius: '8px',
                            background: '#FEF3E8',
                            cursor: 'pointer',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {cita.hora} - {cita.mascota}
                        </div>
                      ))}
                      {citasDelDia.length > 2 && (
                        <div style={{ fontSize: '9px', color: '#999', textAlign: 'center' }}>+{citasDelDia.length - 2} más</div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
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
          <p>Cargando agenda...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Mi Agenda</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Gestiona tus citas y horarios</p>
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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', background: '#F5F5F5', padding: '4px', borderRadius: '40px' }}>
          {[
            { id: 'day', label: 'Día', icon: '📅' },
            { id: 'week', label: 'Semana', icon: '📆' },
            { id: 'month', label: 'Mes', icon: '🗓️' }
          ].map(v => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              style={{
                padding: '10px 24px',
                borderRadius: '40px',
                background: view === v.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : 'transparent',
                border: 'none',
                color: view === v.id ? 'white' : '#666',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: view === v.id ? '600' : '400'
              }}
            >
              <span>{v.icon}</span> {v.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => cambiarFecha(-1)}
            style={{ padding: '10px 16px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer' }}
          >
            ◀
          </button>
          <div style={{ padding: '10px 20px', background: '#FEF3E8', borderRadius: '40px', fontWeight: '500', color: '#EC5B13' }}>
            📅 {view === 'day' ? formatearFecha(selectedDate) : view === 'week' ? `Semana del ${formatearFecha(new Date(selectedDate.setDate(selectedDate.getDate() - selectedDate.getDay() + 1)))}` : `${selectedDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}`}
          </div>
          <button
            onClick={() => cambiarFecha(1)}
            style={{ padding: '10px 16px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer' }}
          >
            ▶
          </button>
        </div>
      </div>

      {view === 'day' && renderDayView()}
      {view === 'week' && renderWeekView()}
      {view === 'month' && renderMonthView()}

      {chatAbierto && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 1000
        }}>
          <Chat
            userId={chatAbierto.userId}
            otherUserId={chatAbierto.otherUserId}
            otherName={chatAbierto.otherName}
            otherRole={chatAbierto.otherRole}
            onClose={() => setChatAbierto(null)}
          />
        </div>
      )}
    </>
  )
}

export default AgendaVeterinaria