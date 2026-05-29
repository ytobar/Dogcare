// src/PAGINAS/Cuidador/ServiciosContratados.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../utils/api'
import Chat from '../../components/Chat'

const ServiciosContratados = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [contrataciones, setContrataciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterEstado, setFilterEstado] = useState('todos')
  const [filterFecha, setFilterFecha] = useState('')
  const [chatAbierto, setChatAbierto] = useState(null)
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    pendientes: 0,
    confirmadas: 0,
    completadas: 0,
    canceladas: 0,
    ingresosTotales: 0,
    ingresosMes: 0
  })

  useEffect(() => {
    const loadContrataciones = async () => {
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

      setUser(userData)
      await cargarContrataciones()
    }

    loadContrataciones()
  }, [])

  const cargarContrataciones = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/cuidador/contrataciones')

      if (response.success && response.contrataciones) {
        const contratacionesData = response.contrataciones

        // Calcular estadísticas
        const total = contratacionesData.length
        const pendientes = contratacionesData.filter(c => c.estado === 'pendiente').length
        const confirmadas = contratacionesData.filter(c => c.estado === 'confirmada').length
        const completadas = contratacionesData.filter(c => c.estado === 'completada').length
        const canceladas = contratacionesData.filter(c => c.estado === 'cancelada').length

        // Ingresos totales (solo completadas)
        const ingresosTotales = contratacionesData
          .filter(c => c.estado === 'completada')
          .reduce((sum, c) => sum + (c.precio || 0), 0)

        // Ingresos del mes actual
        const ahora = new Date()
        const mesActual = ahora.getMonth()
        const anioActual = ahora.getFullYear()

        const ingresosMes = contratacionesData
          .filter(c => {
            const fecha = new Date(c.fecha.split('/').reverse().join('-'))
            return c.estado === 'completada' &&
              fecha.getMonth() === mesActual &&
              fecha.getFullYear() === anioActual
          })
          .reduce((sum, c) => sum + (c.precio || 0), 0)

        setEstadisticas({
          total,
          pendientes,
          confirmadas,
          completadas,
          canceladas,
          ingresosTotales,
          ingresosMes
        })

        setContrataciones(contratacionesData)
      } else {
        setContrataciones([])
      }
    } catch (error) {
      console.error('Error cargando contrataciones:', error)
      setError(error.message || 'Error al cargar las contrataciones')
      setContrataciones([])
    } finally {
      setLoading(false)
    }
  }

  const actualizarEstado = async (id, nuevoEstado) => {
    setUpdating(true)

    try {
      const response = await api.put(`/cuidador/contrataciones/${id}/estado`, {
        estado: nuevoEstado
      })

      if (response.success) {
        await cargarContrataciones()
        alert(`✅ Estado actualizado a ${nuevoEstado}`)
      } else {
        alert(response.error || 'Error al actualizar el estado')
      }
    } catch (error) {
      console.error('Error actualizando estado:', error)
      alert(error.message || 'Error al actualizar el estado')
    } finally {
      setUpdating(false)
    }
  }

  // Función para abrir el chat
  const abrirChat = (contratacion) => {
    const clienteId = contratacion.clienteId || contratacion.owner_id || contratacion.cliente_id || contratacion.user_id
    const clienteNombre = contratacion.cliente_nombre || contratacion.clienteNombre || contratacion.cliente || 'Cliente'

    console.log('🔍 Abriendo chat con cliente:', { clienteId, clienteNombre })

    if (!clienteId || clienteId === 0) {
      console.error('❌ No se pudo obtener el ID del cliente')
      alert('No se puede abrir el chat: ID del cliente no encontrado')
      return
    }

    if (!user?.id) {
      console.error('❌ No se pudo obtener el ID del cuidador')
      alert('No se puede abrir el chat: ID del cuidador no encontrado')
      return
    }

    setChatAbierto({
      userId: user.id,
      otherUserId: clienteId,
      otherName: clienteNombre,
      otherRole: 'cliente'
    })
  }

  // Filtrar contrataciones
  const contratacionesFiltradas = contrataciones.filter(cont => {
    // Búsqueda por cliente o mascota
    const matchSearch = (cont.cliente_nombre || cont.clienteNombre || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase()) ||
      (cont.mascota || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

    // Filtro por estado
    const matchEstado = filterEstado === 'todos' || cont.estado === filterEstado

    // Filtro por fecha
    let matchFecha = true
    if (filterFecha) {
      const fechaCont = cont.fecha.split('/').reverse().join('-')
      matchFecha = fechaCont === filterFecha
    }

    return matchSearch && matchEstado && matchFecha
  })

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  const getEstadoBadge = (estado) => {
    const configs = {
      pendiente: { color: '#FF9800', bg: '#FFF3E0', text: '⏳ Pendiente' },
      confirmada: { color: '#4CAF50', bg: '#E8F5E9', text: '✅ Confirmada' },
      completada: { color: '#2196F3', bg: '#E3F2FD', text: '📋 Completada' },
      cancelada: { color: '#F44336', bg: '#FFEBEE', text: '❌ Cancelada' },
      en_progreso: { color: '#2196F3', bg: '#E3F2FD', text: '🔄 En progreso' }
    }
    return configs[estado] || configs.pendiente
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
          <p>Cargando contrataciones...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Servicios Contratados</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Gestiona los servicios que te han contratado</p>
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

      {/* Tarjetas de estadísticas */}
      {contrataciones.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #EC5B13' }}>
            <span style={{ fontSize: '24px' }}>📋</span>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#EC5B13', margin: '4px 0' }}>{estadisticas.total}</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Total servicios</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #FF9800' }}>
            <span style={{ fontSize: '24px' }}>⏳</span>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#FF9800', margin: '4px 0' }}>{estadisticas.pendientes}</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Pendientes</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #4CAF50' }}>
            <span style={{ fontSize: '24px' }}>✅</span>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#4CAF50', margin: '4px 0' }}>{estadisticas.confirmadas}</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Confirmadas</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #2196F3' }}>
            <span style={{ fontSize: '24px' }}>📋</span>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#2196F3', margin: '4px 0' }}>{estadisticas.completadas}</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Completadas</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #F44336' }}>
            <span style={{ fontSize: '24px' }}>❌</span>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#F44336', margin: '4px 0' }}>{estadisticas.canceladas}</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Canceladas</p>
          </div>
        </div>
      )}

      {/* Ingresos */}
      {contrataciones.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', borderRadius: '16px', padding: '16px', color: 'white' }}>
            <p style={{ fontSize: '12px', opacity: 0.9, margin: 0 }}>💰 Ingresos totales</p>
            <p style={{ fontSize: '24px', fontWeight: '700', margin: '4px 0 0 0' }}>{formatCOP(estadisticas.ingresosTotales)}</p>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #2196F3, #42A5F5)', borderRadius: '16px', padding: '16px', color: 'white' }}>
            <p style={{ fontSize: '12px', opacity: 0.9, margin: 0 }}>📅 Ingresos este mes</p>
            <p style={{ fontSize: '24px', fontWeight: '700', margin: '4px 0 0 0' }}>{formatCOP(estadisticas.ingresosMes)}</p>
          </div>
        </div>
      )}

      {/* Filtros y búsqueda */}
      <div style={{ marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        <div style={{ flex: 2, minWidth: '200px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar por cliente o mascota..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '30px', border: '1px solid #E0E0E0', fontSize: '13px' }}
          />
        </div>

        <select
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
          style={{ padding: '10px 16px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'white', fontSize: '13px', cursor: 'pointer' }}
        >
          <option value="todos">📋 Todos los estados</option>
          <option value="pendiente">⏳ Pendientes</option>
          <option value="confirmada">✅ Confirmadas</option>
          <option value="completada">📋 Completadas</option>
          <option value="cancelada">❌ Canceladas</option>
        </select>

        <input
          type="date"
          value={filterFecha}
          onChange={(e) => setFilterFecha(e.target.value)}
          style={{ padding: '10px 16px', borderRadius: '30px', border: '1px solid #E0E0E0', fontSize: '13px' }}
          placeholder="Filtrar por fecha"
        />

        {(searchTerm || filterEstado !== 'todos' || filterFecha) && (
          <button
            onClick={() => {
              setSearchTerm('')
              setFilterEstado('todos')
              setFilterFecha('')
            }}
            style={{ padding: '8px 16px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'transparent', color: '#666', cursor: 'pointer', fontSize: '12px' }}
          >
            ✖️ Limpiar filtros
          </button>
        )}
      </div>

      {contrataciones.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>📦</span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No tienes servicios contratados</p>
          <p style={{ fontSize: '13px', color: '#999' }}>Cuando un cliente te contrate, aparecerá aquí</p>
        </div>
      ) : contratacionesFiltradas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '48px' }}>🔍</span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No se encontraron contrataciones</p>
          <p style={{ fontSize: '13px', color: '#999' }}>Prueba con otros filtros</p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '12px', textAlign: 'right' }}>
            <span style={{ fontSize: '12px', color: '#999' }}>
              Mostrando {contratacionesFiltradas.length} de {contrataciones.length} contrataciones
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {contratacionesFiltradas.map(cont => {
              const estado = getEstadoBadge(cont.estado)
              return (
                <div key={cont.id} style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: `4px solid ${estado.color}`, transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>{cont.servicio_titulo || cont.servicioTitulo || 'Servicio de cuidado'}</h3>
                      <p style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>
                        Cliente: {cont.cliente_nombre || cont.clienteNombre || cont.cliente}
                        {cont.mascota && <span> • 🐕 {cont.mascota}</span>}
                      </p>
                    </div>
                    <span style={{ background: estado.bg, color: estado.color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' }}>{estado.text}</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '16px' }}>
                    <div>
                      <span style={{ fontSize: '12px', color: '#999' }}>📅 Fecha</span>
                      <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{cont.fecha}</p>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: '#999' }}>⏰ Hora</span>
                      <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{cont.hora}</p>
                    </div>
                    <div>
                      <span style={{ fontSize: '12px', color: '#999' }}>💰 Precio</span>
                      <p style={{ fontWeight: '500', color: '#EC5B13', margin: '4px 0 0 0' }}>{formatCOP(cont.precio)}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #F0F0F0', flexWrap: 'wrap' }}>
                    {(cont.estado === 'pendiente' || cont.estado === 'confirmada') && (
                      <>
                        <button
                          onClick={() => actualizarEstado(cont.id, 'confirmada')}
                          disabled={updating}
                          style={{ padding: '8px 20px', borderRadius: '30px', border: 'none', background: '#4CAF50', color: 'white', cursor: updating ? 'not-allowed' : 'pointer', fontSize: '13px', opacity: updating ? 0.7 : 1 }}
                        >
                          ✅ Confirmar
                        </button>
                        <button
                          onClick={() => actualizarEstado(cont.id, 'cancelada')}
                          disabled={updating}
                          style={{ padding: '8px 20px', borderRadius: '30px', border: '1px solid #F44336', background: 'transparent', color: '#F44336', cursor: updating ? 'not-allowed' : 'pointer', fontSize: '13px', opacity: updating ? 0.7 : 1 }}
                        >
                          ❌ Cancelar
                        </button>
                      </>
                    )}
                    {cont.estado === 'confirmada' && (
                      <button
                        onClick={() => navigate(`/cuidador/registrar-actividad?contratacion=${cont.id}`)}
                        style={{ padding: '8px 20px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer', fontSize: '13px' }}
                      >
                        📝 Registrar actividad
                      </button>
                    )}
                    {cont.estado === 'en_progreso' && (
                      <button
                        onClick={() => actualizarEstado(cont.id, 'completada')}
                        disabled={updating}
                        style={{ padding: '8px 20px', borderRadius: '30px', border: 'none', background: '#2196F3', color: 'white', cursor: updating ? 'not-allowed' : 'pointer', fontSize: '13px', opacity: updating ? 0.7 : 1 }}
                      >
                        ✅ Completar servicio
                      </button>
                    )}
                    {/* ✅ BOTÓN DE CHAT */}
                    <button
                      onClick={() => abrirChat(cont)}
                      style={{ padding: '8px 20px', borderRadius: '30px', border: '1px solid #2196F3', background: 'transparent', color: '#2196F3', cursor: 'pointer', fontSize: '13px' }}
                    >
                      💬 Chat con cliente
                    </button>
                    <Link
                      to={`/cuidador/detalle-reporte/${cont.id}`}
                      style={{ padding: '8px 20px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'transparent', color: '#666', cursor: 'pointer', fontSize: '13px', textDecoration: 'none' }}
                    >
                      Ver detalles
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Modal del Chat */}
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

export default ServiciosContratados