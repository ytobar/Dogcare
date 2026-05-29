// src/PAGINAS/Administrador/GestionPagos.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const GestionPagos = () => {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('todos')
  const [pagos, setPagos] = useState([])
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    monto_total: 0,
    completados: 0,
    pendientes: 0,
    cancelados: 0,
    reembolsados: 0,
    monto_completados: 0,
    monto_pendientes: 0,
    monto_cancelados: 0,
    monto_reembolsados: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [pagoSeleccionado, setPagoSeleccionado] = useState(null)
  const [actionType, setActionType] = useState('') // 'completado', 'reembolsado'

  useEffect(() => {
    const loadPagos = async () => {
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

      await cargarPagos()
    }

    loadPagos()
  }, [filter])

  const cargarPagos = async () => {
    setLoading(true)
    setError('')

    try {
      let url = '/users/admin/pagos'
      if (filter !== 'todos') {
        url += `?estado=${filter}`
      }
      const response = await api.get(url)

      console.log('📋 Respuesta pagos:', response)

      if (response.success && response.data) {
        const pagosData = response.data.pagos || []
        const stats = response.data.estadisticas || {}

        const pagosFormateados = pagosData.map((pago, index) => ({
          id: pago.id,
          idMostrar: index + 1,
          fecha: pago.fecha,
          usuario: pago.cliente,
          email: pago.email,
          mascota: pago.mascota || 'N/A',
          profesional: pago.profesional || 'N/A',
          concepto: pago.concepto,
          monto: pago.monto,
          estado: pago.estado,
          metodo: pago.metodo || 'Tarjeta'
        }))

        setPagos(pagosFormateados)
        setEstadisticas({
          total: stats.total || 0,
          monto_total: stats.monto_total || 0,
          completados: stats.completados || 0,
          pendientes: stats.pendientes || 0,
          cancelados: stats.cancelados || 0,
          reembolsados: stats.reembolsados || 0,
          monto_completados: stats.monto_completados || 0,
          monto_pendientes: stats.monto_pendientes || 0,
          monto_cancelados: stats.monto_cancelados || 0,
          monto_reembolsados: stats.monto_reembolsados || 0
        })
      } else {
        cargarDatosEjemplo()
      }
    } catch (error) {
      console.error('Error cargando pagos:', error)
      cargarDatosEjemplo()
    } finally {
      setLoading(false)
    }
  }

  const confirmarAccion = async () => {
    if (!pagoSeleccionado) return

    try {
      const response = await api.put(`/users/admin/pagos/${pagoSeleccionado.id}`, {
        estado: actionType
      })

      if (response.success) {
        await cargarPagos()
        setShowConfirmModal(false)
        setPagoSeleccionado(null)
        setActionType('')

        if (actionType === 'completado') {
          alert('✅ Pago marcado como pagado')
        } else if (actionType === 'reembolsado') {
          alert('🔄 Reembolso registrado - El pago ahora aparece como Reembolsado')
        }
      } else {
        alert(response.error || 'Error al procesar')
      }
    } catch (error) {
      console.error('Error:', error)
      alert(error.message || 'Error al procesar')
    }
  }

  const cargarDatosEjemplo = () => {
    setPagos([
      { id: 1, idMostrar: 1, fecha: new Date().toLocaleDateString('es-ES'), usuario: 'Juan Pérez', email: 'juan@test.com', mascota: 'Max', profesional: 'Dr. Yerson', concepto: 'Consulta veterinaria', monto: 45000, estado: 'completado', metodo: 'Tarjeta' },
      { id: 2, idMostrar: 2, fecha: new Date().toLocaleDateString('es-ES'), usuario: 'María Gómez', email: 'maria@test.com', mascota: 'Luna', profesional: 'Anderson Acosta', concepto: 'Servicio de cuidado', monto: 35000, estado: 'pendiente', metodo: 'Tarjeta' },
      { id: 3, idMostrar: 3, fecha: new Date().toLocaleDateString('es-ES'), usuario: 'Carlos Ruiz', email: 'carlos@test.com', mascota: 'Thor', profesional: 'Anderson Acosta', concepto: 'Servicio de cuidado', monto: 35000, estado: 'reembolsado', metodo: 'Tarjeta' }
    ])
    setEstadisticas({
      total: 3,
      monto_total: 115000,
      completados: 1,
      pendientes: 1,
      cancelados: 0,
      reembolsados: 1,
      monto_completados: 45000,
      monto_pendientes: 35000,
      monto_cancelados: 0,
      monto_reembolsados: 35000
    })
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  // ✅ FUNCIÓN ACTUALIZADA CON ESTADO REEMBOLSADO
  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'completado':
        return { bg: '#E8F5E9', color: '#4CAF50', text: '✅ Pagado' }
      case 'pendiente':
        return { bg: '#FFF3E0', color: '#FF9800', text: '⏳ Pendiente' }
      case 'cancelado':
        return { bg: '#FFEBEE', color: '#F44336', text: '❌ Cancelado' }
      case 'reembolsado':
        return { bg: '#E3F2FD', color: '#2196F3', text: '🔄 Reembolsado' }
      default:
        return { bg: '#F5F5F5', color: '#999', text: estado }
    }
  }

  if (loading) {
    return (
      <>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>💰 Gestión de Pagos</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Administra los pagos y transacciones de la plataforma</p>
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
            <p>Cargando pagos del sistema...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>💰 Gestión de Pagos</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Administra los pagos y transacciones de la plataforma</p>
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #EC5B13' }}>
          <p style={{ fontSize: '13px', color: '#666', marginBottom: '8px' }}>Total Pagos</p>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#333' }}>{estadisticas.total}</p>
          <p style={{ fontSize: '14px', fontWeight: '600', color: '#EC5B13' }}>{formatCOP(estadisticas.monto_total)}</p>
        </div>
        <div style={{ background: '#E8F5E9', borderRadius: '20px', padding: '20px', borderLeft: '4px solid #4CAF50' }}>
          <p style={{ fontSize: '13px', color: '#4CAF50', marginBottom: '8px' }}>✅ Pagados</p>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#4CAF50' }}>{estadisticas.completados}</p>
          <p style={{ fontSize: '14px', fontWeight: '600', color: '#4CAF50' }}>{formatCOP(estadisticas.monto_completados)}</p>
        </div>
        <div style={{ background: '#FFF3E0', borderRadius: '20px', padding: '20px', borderLeft: '4px solid #FF9800' }}>
          <p style={{ fontSize: '13px', color: '#FF9800', marginBottom: '8px' }}>⏳ Pendientes</p>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#FF9800' }}>{estadisticas.pendientes}</p>
          <p style={{ fontSize: '14px', fontWeight: '600', color: '#FF9800' }}>{formatCOP(estadisticas.monto_pendientes)}</p>
        </div>
        <div style={{ background: '#E3F2FD', borderRadius: '20px', padding: '20px', borderLeft: '4px solid #2196F3' }}>
          <p style={{ fontSize: '13px', color: '#2196F3', marginBottom: '8px' }}>🔄 Reembolsados</p>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#2196F3' }}>{estadisticas.reembolsados || 0}</p>
          <p style={{ fontSize: '14px', fontWeight: '600', color: '#2196F3' }}>{formatCOP(estadisticas.monto_reembolsados || 0)}</p>
        </div>
        <div style={{ background: '#FFEBEE', borderRadius: '20px', padding: '20px', borderLeft: '4px solid #F44336' }}>
          <p style={{ fontSize: '13px', color: '#F44336', marginBottom: '8px' }}>❌ Cancelados</p>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#F44336' }}>{estadisticas.cancelados}</p>
          <p style={{ fontSize: '14px', fontWeight: '600', color: '#F44336' }}>{formatCOP(estadisticas.monto_cancelados)}</p>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { id: 'todos', label: 'Todos', icon: '📋', count: estadisticas.total },
          { id: 'completado', label: 'Pagados', icon: '✅', count: estadisticas.completados },
          { id: 'pendiente', label: 'Pendientes', icon: '⏳', count: estadisticas.pendientes },
          { id: 'reembolsado', label: 'Reembolsados', icon: '🔄', count: estadisticas.reembolsados || 0 },
          { id: 'cancelado', label: 'Cancelados', icon: '❌', count: estadisticas.cancelados }
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            style={{
              padding: '10px 24px',
              borderRadius: '40px',
              background: filter === f.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5',
              border: 'none',
              color: filter === f.id ? 'white' : '#666',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: filter === f.id ? '600' : '400'
            }}
          >
            <span>{f.icon}</span> {f.label}
            <span style={{
              background: filter === f.id ? 'rgba(255,255,255,0.2)' : '#E0E0E0',
              padding: '2px 8px',
              borderRadius: '20px',
              fontSize: '11px'
            }}>
              {f.count}
            </span>
          </button>
        ))}

        <button
          onClick={cargarPagos}
          style={{
            marginLeft: 'auto',
            padding: '10px 20px',
            borderRadius: '40px',
            background: 'transparent',
            border: '1px solid #EC5B13',
            color: '#EC5B13',
            cursor: 'pointer',
            fontSize: '13px'
          }}
        >
          🔄 Actualizar
        </button>
      </div>

      {/* Tabla de pagos */}
      <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
            <thead>
              <tr style={{ background: '#FEF3E8', borderBottom: '2px solid #EC5B13' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#333' }}>ID</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#333' }}>Fecha</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#333' }}>Cliente</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#333' }}>Mascota</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#333' }}>Servicio</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#333' }}>Monto</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#333' }}>Estado</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#333' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagos.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ padding: '60px', textAlign: 'center', color: '#666' }}>
                    <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>💰</span>
                    No hay pagos registrados en esta categoría
                  </td>
                </tr>
              ) : (
                pagos.map((pago) => {
                  const estado = getEstadoBadge(pago.estado)
                  return (
                    <tr key={pago.id} style={{ borderBottom: '1px solid #F0F0F0' }}>
                      <td style={{ padding: '16px', fontWeight: '500' }}>#{pago.idMostrar}</td>
                      <td style={{ padding: '16px', color: '#666', fontSize: '13px' }}>{pago.fecha}</td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ fontWeight: '500' }}>{pago.usuario}</div>
                        <p style={{ fontSize: '11px', color: '#999', margin: '4px 0 0 0' }}>{pago.email}</p>
                      </td>
                      <td style={{ padding: '16px', fontSize: '13px' }}>{pago.mascota}</td>
                      <td style={{ padding: '16px', fontSize: '13px' }}>
                        {pago.concepto}
                        <div style={{ fontSize: '11px', color: '#999' }}>{pago.profesional}</div>
                      </td>
                      <td style={{ padding: '16px', fontWeight: '700', color: '#EC5B13', fontSize: '15px' }}>
                        {formatCOP(pago.monto)}
                      </td>
                      <td style={{ padding: '16px' }}>
                        <span style={{
                          background: estado.bg,
                          color: estado.color,
                          padding: '6px 14px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500'
                        }}>
                          {estado.text}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }}>
                        {pago.estado === 'pendiente' && (
                          <button
                            onClick={() => {
                              setPagoSeleccionado(pago)
                              setActionType('completado')
                              setShowConfirmModal(true)
                            }}
                            style={{
                              padding: '8px 18px',
                              borderRadius: '20px',
                              border: 'none',
                              background: '#4CAF50',
                              color: 'white',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            ✅ Marcar pagado
                          </button>
                        )}
                        {pago.estado === 'cancelado' && (
                          <button
                            onClick={() => {
                              setPagoSeleccionado(pago)
                              setActionType('reembolsado')
                              setShowConfirmModal(true)
                            }}
                            style={{
                              padding: '8px 18px',
                              borderRadius: '20px',
                              border: 'none',
                              background: '#2196F3',
                              color: 'white',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            🔄 Reembolsar
                          </button>
                        )}
                        {pago.estado === 'reembolsado' && (
                          <span style={{ color: '#2196F3', fontSize: '20px' }}>✓</span>
                        )}
                        {pago.estado === 'completado' && (
                          <span style={{ color: '#4CAF50', fontSize: '20px' }}>✓</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de confirmación */}
      {showConfirmModal && pagoSeleccionado && (
        <>
          <div
            onClick={() => setShowConfirmModal(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(2px)',
              zIndex: 999
            }}
          />
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '400px',
            backgroundColor: 'white',
            borderRadius: '24px',
            zIndex: 1000,
            padding: '28px',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '48px' }}>{actionType === 'completado' ? '✅' : '🔄'}</span>
            <h3 style={{ fontSize: '20px', fontWeight: '700', margin: '16px 0 8px 0' }}>
              {actionType === 'completado' ? 'Confirmar pago' : 'Registrar reembolso'}
            </h3>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
              {actionType === 'completado'
                ? `¿Marcar como pagado el monto de ${formatCOP(pagoSeleccionado.monto)} para ${pagoSeleccionado.usuario}?`
                : `¿Registrar el reembolso de ${formatCOP(pagoSeleccionado.monto)} para ${pagoSeleccionado.usuario}?`
              }
            </p>
            <p style={{ fontSize: '12px', color: '#999', marginBottom: '24px', background: '#F5F5F5', padding: '8px', borderRadius: '12px' }}>
              {pagoSeleccionado.concepto} - {pagoSeleccionado.mascota}
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowConfirmModal(false)}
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
                onClick={confirmarAccion}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '40px',
                  border: 'none',
                  background: actionType === 'completado' ? '#4CAF50' : '#2196F3',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                {actionType === 'completado' ? 'Confirmar pago' : 'Registrar reembolso'}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default GestionPagos