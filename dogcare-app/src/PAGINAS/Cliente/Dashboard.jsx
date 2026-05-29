// src/PAGINAS/Cliente/Dashboard.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../utils/api'

const Dashboard = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState({
    stats: {
      total_pets: 0,
      total_appointments: 0,
      pending_appointments: 0,
      total_orders: 0,
      total_spent: 0
    },
    recentAppointments: [],
    upcomingAppointments: []
  })

  useEffect(() => {
    const loadDashboard = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }
      setUser(userData)
      await loadDashboardData()
    }

    loadDashboard()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)

    try {
      // GET /api/dashboard
      const response = await api.get('/dashboard')

      console.log('📊 Respuesta del dashboard:', response)

      if (response.success && response.dashboard) {
        // Asegurar que siempre haya arrays, incluso si vienen undefined
        setDashboardData({
          stats: {
            total_pets: response.dashboard.stats?.total_pets || 0,
            total_appointments: response.dashboard.stats?.total_appointments || 0,
            pending_appointments: response.dashboard.stats?.pending_appointments || 0,
            total_orders: response.dashboard.stats?.total_orders || 0,
            total_spent: response.dashboard.stats?.total_spent || 0
          },
          recentAppointments: response.dashboard.recentAppointments || [],
          upcomingAppointments: response.dashboard.upcomingAppointments || []
        })
      }
    } catch (error) {
      console.error('Error cargando dashboard:', error)
      // Mantener valores por defecto
    } finally {
      setLoading(false)
    }
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price || 0)
  }

  const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'Fecha no disponible'
    const fecha = new Date(fechaISO)
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
  }

  const formatHora = (fechaISO) => {
    if (!fechaISO) return ''
    const fecha = new Date(fechaISO)
    return fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  }

  const getNombre = () => {
    if (user) return user.name?.split(' ')[0] || user.email?.split('@')[0] || 'Amigo'
    return 'Amigo'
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
          <p style={{ color: '#666' }}>Cargando tu dashboard...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  const { stats, recentAppointments, upcomingAppointments } = dashboardData

  return (
    <div style={{ paddingBottom: '40px' }}>
      {/* Header con saludo personalizado */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>
              ¡Bienvenido de vuelta, {getNombre()}! 👋
            </h1>
            <p style={{ fontSize: '16px', color: '#666666' }}>
              {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <Link
            to="/cliente/registrar-mascota"
            style={{
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '40px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '14px',
              boxShadow: '0 4px 12px rgba(236,91,19,0.3)'
            }}
          >
            + Registrar mascota
          </Link>
        </div>
      </div>

      {/* Tarjetas de estadísticas */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        {/* Mascotas */}
        <div style={{
          background: 'white',
          borderRadius: '24px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          borderLeft: '4px solid #EC5B13'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: '#FEF3E8',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '24px' }}>🐕</span>
          </div>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#EC5B13', margin: 0 }}>{stats.total_pets || 0}</p>
          <p style={{ fontSize: '14px', color: '#666', margin: '4px 0 0 0' }}>Mascotas registradas</p>
          <Link to="/cliente/mis-perros" style={{ fontSize: '12px', color: '#EC5B13', textDecoration: 'none', marginTop: '8px', display: 'inline-block' }}>Ver todas →</Link>
        </div>

        {/* Citas */}
        <div style={{
          background: 'white',
          borderRadius: '24px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          borderLeft: '4px solid #2196F3'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: '#E3F2FD',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '24px' }}>📅</span>
          </div>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#2196F3', margin: 0 }}>{stats.total_appointments || 0}</p>
          <p style={{ fontSize: '14px', color: '#666', margin: '4px 0 0 0' }}>Citas totales</p>
          {(stats.pending_appointments || 0) > 0 && (
            <span style={{
              fontSize: '12px',
              color: '#FF9800',
              background: '#FFF3E0',
              padding: '2px 8px',
              borderRadius: '20px',
              display: 'inline-block',
              marginTop: '8px'
            }}>
              {stats.pending_appointments} pendientes
            </span>
          )}
        </div>

        {/* Pedidos */}
        <div style={{
          background: 'white',
          borderRadius: '24px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          borderLeft: '4px solid #4CAF50'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: '#E8F5E9',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '24px' }}>📦</span>
          </div>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#4CAF50', margin: 0 }}>{stats.total_orders || 0}</p>
          <p style={{ fontSize: '14px', color: '#666', margin: '4px 0 0 0' }}>Pedidos realizados</p>
          <Link to="/cliente/mis-pedidos" style={{ fontSize: '12px', color: '#4CAF50', textDecoration: 'none', marginTop: '8px', display: 'inline-block' }}>Ver historial →</Link>
        </div>

        {/* Gastos */}
        <div style={{
          background: 'white',
          borderRadius: '24px',
          padding: '20px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          borderLeft: '4px solid #FF9800'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: '#FFF3E0',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '24px' }}>💰</span>
          </div>
          <p style={{ fontSize: '22px', fontWeight: '800', color: '#FF9800', margin: 0 }}>{formatCOP(stats.total_spent)}</p>
          <p style={{ fontSize: '14px', color: '#666', margin: '4px 0 0 0' }}>Total gastado</p>
        </div>
      </div>

      {/* Sección principal - Dos columnas */}
      <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
        {/* Próximas citas */}
        <div style={{
          flex: 1.5,
          minWidth: '300px',
          background: 'white',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
        }}>
          <div style={{
            padding: '20px 24px',
            background: '#FEF3E8',
            borderBottom: '1px solid #F0F0F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>📅 Próximas citas</h2>
              <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>
                {(stats.pending_appointments || 0)} citas pendientes
              </p>
            </div>
            <Link to="/cliente/mis-citas" style={{ color: '#EC5B13', fontSize: '13px', textDecoration: 'none', fontWeight: '500' }}>
              Ver todas →
            </Link>
          </div>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {(!upcomingAppointments || upcomingAppointments.length === 0) && (!recentAppointments || recentAppointments.length === 0) ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <span style={{ fontSize: '48px' }}>📅</span>
                <p style={{ fontSize: '14px', color: '#666', marginTop: '12px' }}>No tienes citas programadas</p>
                <Link to="/cliente/agendar-cita" style={{ fontSize: '13px', color: '#EC5B13', textDecoration: 'none' }}>
                  Agendar una cita →
                </Link>
              </div>
            ) : (
              (upcomingAppointments && upcomingAppointments.length > 0 ? upcomingAppointments : (recentAppointments || []).slice(0, 5)).map((cita, idx) => {
                const isPast = new Date(cita.appointment_date) < new Date()
                return (
                  <div
                    key={cita.id || idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '16px 20px',
                      borderBottom: '1px solid #F0F0F0',
                      background: idx % 2 === 0 ? 'white' : '#FAFAFA',
                      opacity: isPast ? 0.7 : 1
                    }}
                  >
                    <div style={{ minWidth: '80px' }}>
                      <div style={{
                        background: cita.status === 'cancelada' ? '#FFEBEE' : '#FEF3E8',
                        padding: '8px 12px',
                        borderRadius: '12px',
                        textAlign: 'center'
                      }}>
                        <p style={{
                          fontSize: '14px',
                          fontWeight: '700',
                          color: cita.status === 'cancelada' ? '#F44336' : '#EC5B13',
                          margin: 0
                        }}>
                          {formatFecha(cita.appointment_date)}
                        </p>
                        <p style={{ fontSize: '11px', color: '#666', margin: '2px 0 0 0' }}>
                          {formatHora(cita.appointment_date)}
                        </p>
                      </div>
                    </div>
                    <div style={{ flex: 1, marginLeft: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>
                          {cita.pet_name || 'Mascota'}
                        </h3>
                        {cita.status === 'cancelada' && (
                          <span style={{
                            background: '#F44336',
                            color: 'white',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            fontSize: '10px'
                          }}>
                            Cancelada
                          </span>
                        )}
                        {cita.status === 'confirmada' && (
                          <span style={{
                            background: '#4CAF50',
                            color: 'white',
                            padding: '2px 8px',
                            borderRadius: '12px',
                            fontSize: '10px'
                          }}>
                            Confirmada
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>
                        {cita.service_type === 'veterinaria' ? '🩺 Consulta veterinaria' : '🧹 Servicio de cuidado'}
                      </p>
                    </div>
                    {!isPast && cita.status !== 'cancelada' && (
                      <Link
                        to={`/cliente/detalle-cita/${cita.id}`}
                        style={{
                          background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                          color: 'white',
                          border: 'none',
                          padding: '8px 20px',
                          borderRadius: '30px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '500',
                          textDecoration: 'none'
                        }}
                      >
                        Ver detalles
                      </Link>
                    )}
                  </div>
                )
              })
            )}
          </div>
          <div style={{ padding: '12px 20px', borderTop: '1px solid #F0F0F0', textAlign: 'center' }}>
            <Link
              to="/cliente/agendar-cita"
              style={{
                display: 'inline-block',
                background: 'none',
                border: 'none',
                color: '#EC5B13',
                fontSize: '13px',
                textDecoration: 'none',
                fontWeight: '500'
              }}
            >
              + Agendar nueva cita
            </Link>
          </div>
        </div>

        {/* Tips y recomendaciones */}
        <div style={{ flex: 1, minWidth: '280px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #FFF5F0, #FFFFFF)',
            borderRadius: '24px',
            padding: '24px',
            border: '1px solid rgba(236,91,19,0.1)',
            marginBottom: '24px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <span style={{ fontSize: '32px' }}>🐾</span>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#EC5B13', margin: 0 }}>Consejo del día</h3>
            </div>
            <p style={{ fontSize: '14px', color: '#666', lineHeight: '1.6', marginBottom: '16px' }}>
              "Las visitas regulares al veterinario pueden detectar problemas de salud a tiempo.
              Recuerda mantener al día las vacunas de tu mascota."
            </p>
            <Link to="/cliente/guias-primeros-auxilios" style={{ fontSize: '13px', color: '#EC5B13', textDecoration: 'none', fontWeight: '500' }}>
              Ver guías de primeros auxilios →
            </Link>
          </div>

          <div style={{
            background: 'white',
            borderRadius: '24px',
            padding: '24px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            textAlign: 'center'
          }}>
            <span style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }}>🎉</span>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#333', marginBottom: '8px' }}>
              ¿Listo para consentir a tu mascota?
            </h3>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
              Encuentra productos y servicios especializados
            </p>
            <Link
              to="/cliente/tienda"
              style={{
                display: 'inline-block',
                background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                color: 'white',
                padding: '10px 24px',
                borderRadius: '40px',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              Explorar tienda
            </Link>
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div style={{ marginTop: '32px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>⚡ Acciones rápidas</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '16px'
        }}>
          <Link
            to="/cliente/mis-perros"
            style={{
              padding: '20px',
              borderRadius: '20px',
              border: '1px solid #E0E0E0',
              background: 'white',
              cursor: 'pointer',
              textAlign: 'center',
              textDecoration: 'none',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <span style={{ fontSize: '32px' }}>🐕</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0', color: '#333' }}>Mis Perros</p>
          </Link>
          <Link
            to="/cliente/agendar-cita"
            style={{
              padding: '20px',
              borderRadius: '20px',
              border: '1px solid #E0E0E0',
              background: 'white',
              cursor: 'pointer',
              textAlign: 'center',
              textDecoration: 'none',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <span style={{ fontSize: '32px' }}>📅</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0', color: '#333' }}>Agendar cita</p>
          </Link>
          <Link
            to="/cliente/tienda"
            style={{
              padding: '20px',
              borderRadius: '20px',
              border: '1px solid #E0E0E0',
              background: 'white',
              cursor: 'pointer',
              textAlign: 'center',
              textDecoration: 'none',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <span style={{ fontSize: '32px' }}>🛍️</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0', color: '#333' }}>Tienda</p>
          </Link>
          <Link
            to="/cliente/perfil"
            style={{
              padding: '20px',
              borderRadius: '20px',
              border: '1px solid #E0E0E0',
              background: 'white',
              cursor: 'pointer',
              textAlign: 'center',
              textDecoration: 'none',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <span style={{ fontSize: '32px' }}>👤</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0', color: '#333' }}>Mi Perfil</p>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Dashboard