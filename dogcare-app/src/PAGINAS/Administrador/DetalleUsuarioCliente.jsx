// src/PAGINAS/Administrador/DetalleUsuarioCliente.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const DetalleUsuarioCliente = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [usuario, setUsuario] = useState(null)
  const [mascotas, setMascotas] = useState([])
  const [citas, setCitas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadUserData = async () => {
      // Verificar autenticación y rol de admin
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

      await cargarUsuario()
      await cargarMascotas()
      await cargarCitas()
      setLoading(false)
    }

    loadUserData()
  }, [id])

  const cargarUsuario = async () => {
    try {
      // ✅ RUTA CORREGIDA: /users/usuarios/:id
      const response = await api.get(`/users/usuarios/${id}`)

      console.log('📋 Respuesta usuario:', response)

      if (response.success && response.user) {
        setUsuario(response.user)
      } else {
        setError('Usuario no encontrado')
      }
    } catch (error) {
      console.error('Error cargando usuario:', error)
      setError(error.message || 'Error al cargar el usuario')
    }
  }

  const cargarMascotas = async () => {
    try {
      // ✅ RUTA CORREGIDA: /users/usuarios/:id/mascotas
      const response = await api.get(`/users/usuarios/${id}/mascotas`)

      console.log('📋 Respuesta mascotas:', response)

      if (response.success && response.mascotas) {
        setMascotas(response.mascotas)
      } else {
        setMascotas([])
      }
    } catch (error) {
      console.error('Error cargando mascotas:', error)
      setMascotas([])
    }
  }

  const cargarCitas = async () => {
    try {
      // ✅ RUTA CORREGIDA: /users/usuarios/:id/citas
      const response = await api.get(`/users/usuarios/${id}/citas`)

      console.log('📋 Respuesta citas:', response)

      if (response.success && response.citas) {
        setCitas(response.citas)
      } else {
        setCitas([])
      }
    } catch (error) {
      console.error('Error cargando citas:', error)
      setCitas([])
    }
  }

  const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'Fecha no disponible'
    const fecha = new Date(fechaISO)
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  const getEstadoBadge = (estado) => {
    const configs = {
      pendiente: { color: '#FF9800', bg: '#FFF3E0', text: 'Pendiente' },
      confirmada: { color: '#4CAF50', bg: '#E8F5E9', text: 'Confirmada' },
      completada: { color: '#2196F3', bg: '#E3F2FD', text: 'Completada' },
      cancelada: { color: '#F44336', bg: '#FFEBEE', text: 'Cancelada' }
    }
    return configs[estado] || configs.pendiente
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/admin/gestion-usuarios')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a Gestión de Usuarios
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
            <p style={{ color: '#666' }}>Cargando datos del usuario...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  if (error || !usuario) {
    return (
      <>
        <button onClick={() => navigate('/admin/gestion-usuarios')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a Gestión de Usuarios
        </button>
        <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>❌</span>
          <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error || 'Usuario no encontrado'}</p>
          <button
            onClick={() => navigate('/admin/gestion-usuarios')}
            style={{
              marginTop: '20px',
              padding: '10px 24px',
              background: '#EC5B13',
              color: 'white',
              border: 'none',
              borderRadius: '30px',
              cursor: 'pointer'
            }}
          >
            Volver a gestión de usuarios
          </button>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/admin/gestion-usuarios')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver a Gestión de Usuarios
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Detalle de Usuario</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Información completa del cliente</p>
      </div>

      {/* Información del usuario */}
      <div style={{ background: 'white', borderRadius: '24px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #EC5B13' }}>
            <img
              src={usuario.avatar || 'https://randomuser.me/api/portraits/men/1.jpg'}
              alt={usuario.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.target.src = 'https://randomuser.me/api/portraits/men/1.jpg' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>{usuario.name}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>Email</span>
                <p style={{ fontWeight: '500' }}>{usuario.email}</p>
              </div>
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>Teléfono</span>
                <p style={{ fontWeight: '500' }}>{usuario.phone || 'No registrado'}</p>
              </div>
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>Rol</span>
                <p style={{ fontWeight: '500' }}>🐕 Cliente</p>
              </div>
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>Fecha registro</span>
                <p style={{ fontWeight: '500' }}>{usuario.created_at ? formatFecha(usuario.created_at) : 'No disponible'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mascotas */}
      <div style={{ background: 'white', borderRadius: '24px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>🐕 Mascotas ({mascotas.length})</h2>
        {mascotas.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '40px', color: '#666' }}>No tiene mascotas registradas</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {mascotas.map(m => (
              <div key={m.id} style={{ padding: '16px', background: '#F9F9F9', borderRadius: '16px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img
                    src={m.photo || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=80&h=80&fit=crop'}
                    alt={m.name}
                    style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=80&h=80&fit=crop' }}
                  />
                  <div>
                    <p style={{ fontWeight: '600', margin: 0 }}>{m.name}</p>
                    <p style={{ fontSize: '12px', color: '#666' }}>{m.breed || 'No especificada'} • {m.weight || '?'} kg</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Citas */}
      <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>📅 Citas ({citas.length})</h2>
        {citas.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '40px', color: '#666' }}>No tiene citas agendadas</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {citas.map(c => {
              const estado = getEstadoBadge(c.status)
              return (
                <div key={c.id} style={{ padding: '12px', background: '#F9F9F9', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <p style={{ fontWeight: '500', margin: 0 }}>{c.mascota_nombre || 'Mascota'}</p>
                    <p style={{ fontSize: '12px', color: '#666' }}>
                      {c.fecha ? c.fecha : (c.appointment_date ? formatFecha(c.appointment_date) : 'Fecha no disponible')}
                    </p>
                  </div>
                  <span style={{ background: estado.bg, color: estado.color, padding: '4px 12px', borderRadius: '20px', fontSize: '11px' }}>
                    {estado.text}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}

export default DetalleUsuarioCliente