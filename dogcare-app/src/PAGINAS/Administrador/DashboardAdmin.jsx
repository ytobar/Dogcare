// src/PAGINAS/Administrador/DashboardAdmin.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../utils/api'

const DashboardAdmin = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    totalUsuarios: 0,
    clientes: 0,
    veterinarios: 0,
    cuidadores: 0,
    admins: 0,
    citasTotales: 0,
    ingresosMes: 0,
    guiasPublicadas: 0
  })
  const [loading, setLoading] = useState(true)
  const [usuariosRecientes, setUsuariosRecientes] = useState([])

  useEffect(() => {
    const loadDashboard = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }

      // Verificar que sea admin
      const userRole = api.getCurrentRole()
      if (userRole !== 'admin' && userRole !== 'administrador') {
        navigate('/')
        return
      }

      setUser(userData)
      await cargarDashboardData()
    }

    loadDashboard()
  }, [])

  const cargarDashboardData = async () => {
    setLoading(true)

    try {
      // GET /api/dashboard/admin
      const response = await api.get('/dashboard/admin')

      if (response.success && response.dashboard) {
        const dashboard = response.dashboard

        setStats({
          totalUsuarios: dashboard.stats?.total_users || 0,
          clientes: dashboard.stats?.total_clients || 0,
          veterinarios: dashboard.stats?.total_veterinarians || 0,
          cuidadores: dashboard.stats?.total_caregivers || 0,
          admins: dashboard.stats?.total_admins || 0,
          citasTotales: dashboard.stats?.total_appointments || 0,
          ingresosMes: dashboard.stats?.monthly_revenue || 0,
          guiasPublicadas: dashboard.stats?.total_guides || 0
        })

        setUsuariosRecientes(dashboard.recentUsers || [])
      } else {
        // Datos de ejemplo mientras el backend está en desarrollo
        setStats({
          totalUsuarios: 24,
          clientes: 15,
          veterinarios: 4,
          cuidadores: 3,
          admins: 2,
          citasTotales: 187,
          ingresosMes: 4850000,
          guiasPublicadas: 12
        })

        setUsuariosRecientes([
          { id: 1, name: 'Juan Pérez', email: 'juan@test.com', rol: 'cliente', avatar: 'https://randomuser.me/api/portraits/men/1.jpg', fechaRegistro: new Date().toISOString() },
          { id: 2, name: 'María Gómez', email: 'maria@test.com', rol: 'cliente', avatar: 'https://randomuser.me/api/portraits/women/1.jpg', fechaRegistro: new Date().toISOString() },
          { id: 3, name: 'Dr. Carlos Martínez', email: 'carlos@vet.com', rol: 'veterinario', avatar: 'https://randomuser.me/api/portraits/men/2.jpg', fechaRegistro: new Date().toISOString() }
        ])
      }
    } catch (error) {
      console.error('Error cargando dashboard admin:', error)
      // Datos de ejemplo como fallback
      setStats({
        totalUsuarios: 24,
        clientes: 15,
        veterinarios: 4,
        cuidadores: 3,
        admins: 2,
        citasTotales: 187,
        ingresosMes: 4850000,
        guiasPublicadas: 12
      })

      setUsuariosRecientes([
        { id: 1, name: 'Juan Pérez', email: 'juan@test.com', rol: 'cliente', avatar: 'https://randomuser.me/api/portraits/men/1.jpg', fechaRegistro: new Date().toISOString() },
        { id: 2, name: 'María Gómez', email: 'maria@test.com', rol: 'cliente', avatar: 'https://randomuser.me/api/portraits/women/1.jpg', fechaRegistro: new Date().toISOString() }
      ])
    } finally {
      setLoading(false)
    }
  }

  const getRolBadge = (rol) => {
    const configs = {
      cliente: { color: '#4CAF50', bg: '#E8F5E9', icon: '🐕' },
      veterinario: { color: '#2196F3', bg: '#E3F2FD', icon: '🩺' },
      cuidador: { color: '#FF9800', bg: '#FFF3E0', icon: '🧹' },
      admin: { color: '#9C27B0', bg: '#F3E5F5', icon: '👑' },
      administrador: { color: '#9C27B0', bg: '#F3E5F5', icon: '👑' }
    }
    return configs[rol] || configs.cliente
  }

  const getNombreAdmin = () => {
    if (user) return user.name?.split(' ')[0] || 'Administrador'
    return 'Administrador'
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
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
          <p style={{ color: '#666' }}>Cargando dashboard...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <div style={{ paddingBottom: '40px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Dashboard Administrador</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Tarjetas de estadísticas - Primera fila */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #EC5B13' }}>
          <span style={{ fontSize: '32px' }}>👥</span>
          <p style={{ fontSize: '28px', fontWeight: '700', color: '#EC5B13', margin: '8px 0 0 0' }}>{stats.totalUsuarios}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Usuarios Totales</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #4CAF50' }}>
          <span style={{ fontSize: '32px' }}>🐕</span>
          <p style={{ fontSize: '28px', fontWeight: '700', color: '#4CAF50', margin: '8px 0 0 0' }}>{stats.clientes}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Clientes</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #2196F3' }}>
          <span style={{ fontSize: '32px' }}>🩺</span>
          <p style={{ fontSize: '28px', fontWeight: '700', color: '#2196F3', margin: '8px 0 0 0' }}>{stats.veterinarios}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Veterinarios</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #FF9800' }}>
          <span style={{ fontSize: '32px' }}>🧹</span>
          <p style={{ fontSize: '28px', fontWeight: '700', color: '#FF9800', margin: '8px 0 0 0' }}>{stats.cuidadores}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Cuidadores</p>
        </div>
      </div>

      {/* Segunda fila de tarjetas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #9C27B0' }}>
          <span style={{ fontSize: '32px' }}>👑</span>
          <p style={{ fontSize: '28px', fontWeight: '700', color: '#9C27B0', margin: '8px 0 0 0' }}>{stats.admins}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Administradores</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #EC5B13' }}>
          <span style={{ fontSize: '32px' }}>📅</span>
          <p style={{ fontSize: '28px', fontWeight: '700', color: '#EC5B13', margin: '8px 0 0 0' }}>{stats.citasTotales}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Citas Totales</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #4CAF50' }}>
          <span style={{ fontSize: '32px' }}>📚</span>
          <p style={{ fontSize: '28px', fontWeight: '700', color: '#4CAF50', margin: '8px 0 0 0' }}>{stats.guiasPublicadas}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Guías Publicadas</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #FF9800' }}>
          <span style={{ fontSize: '32px' }}>💰</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#FF9800', margin: '8px 0 0 0' }}>{formatCOP(stats.ingresosMes)}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Ingresos del Mes</p>
        </div>
      </div>

      {/* Usuarios recientes */}
      <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ padding: '20px 24px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>👥 Usuarios Recientes</h2>
            <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>Últimos usuarios registrados en la plataforma</p>
          </div>
          <Link to="/admin/gestion-usuarios" style={{ color: '#EC5B13', fontSize: '13px', textDecoration: 'none', fontWeight: '500' }}>Ver todos →</Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          {usuariosRecientes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ color: '#666' }}>No hay usuarios registrados</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#FAFAFA', borderBottom: '1px solid #F0F0F0' }}>
                  <th style={{ padding: '16px', textAlign: 'left' }}>Usuario</th>
                  <th style={{ padding: '16px', textAlign: 'left' }}>Email</th>
                  <th style={{ padding: '16px', textAlign: 'left' }}>Rol</th>
                  <th style={{ padding: '16px', textAlign: 'left' }}>Fecha Registro</th>
                  <th style={{ padding: '16px', textAlign: 'left' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuariosRecientes.map((usuario, idx) => {
                  const rolBadge = getRolBadge(usuario.rol)
                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid #F0F0F0' }}>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={usuario.avatar || 'https://randomuser.me/api/portraits/men/1.jpg'}
                            alt={usuario.name}
                            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                            onError={(e) => { e.target.src = 'https://randomuser.me/api/portraits/men/1.jpg' }}
                          />
                          <span style={{ fontWeight: '500' }}>{usuario.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '16px', color: '#666' }}>{usuario.email}</td>
                      <td style={{ padding: '16px' }}>
                        <span style={{ background: rolBadge.bg, color: rolBadge.color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' }}>
                          {rolBadge.icon} {usuario.rol}
                        </span>
                      </td>
                      <td style={{ padding: '16px', color: '#666' }}>
                        {usuario.fechaRegistro ? new Date(usuario.fechaRegistro).toLocaleDateString() : 'No disponible'}
                      </td>
                      <td style={{ padding: '16px' }}>
                        <button
                          onClick={() => navigate(`/admin/detalle-usuario/${usuario.rol}/${usuario.id}`)}
                          style={{ padding: '6px 16px', borderRadius: '20px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '12px' }}
                        >
                          Ver detalles
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Acciones rápidas */}
      <div style={{ marginTop: '32px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>⚡ Acciones rápidas</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <button onClick={() => navigate('/admin/gestion-usuarios')} style={{ padding: '16px', borderRadius: '20px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
            <span style={{ fontSize: '32px' }}>👥</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0' }}>Gestionar Usuarios</p>
          </button>
          <button onClick={() => navigate('/admin/moderacion-guias')} style={{ padding: '16px', borderRadius: '20px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
            <span style={{ fontSize: '32px' }}>📚</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0' }}>Moderar Guías</p>
          </button>
          <button onClick={() => navigate('/admin/finanzas')} style={{ padding: '16px', borderRadius: '20px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
            <span style={{ fontSize: '32px' }}>💰</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0' }}>Ver Finanzas</p>
          </button>
          <button onClick={() => navigate('/admin/configuracion-general')} style={{ padding: '16px', borderRadius: '20px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
            <span style={{ fontSize: '32px' }}>🔧</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0' }}>Configuración</p>
          </button>
        </div>
      </div>
    </div>
  )
}

export default DashboardAdmin