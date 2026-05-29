// src/PAGINAS/Administrador/DetalleUsuarioCuidador.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const DetalleUsuarioCuidador = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [usuario, setUsuario] = useState(null)
  const [servicios, setServicios] = useState([])
  const [contrataciones, setContrataciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadUserData = async () => {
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
      await cargarServicios()
      await cargarContrataciones()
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

  const cargarServicios = async () => {
    try {
      // ✅ RUTA CORREGIDA: /users/usuarios/:id/servicios
      const response = await api.get(`/users/usuarios/${id}/servicios`)

      console.log('📋 Respuesta servicios:', response)

      if (response.success) {
        setServicios(response.servicios || [])
      } else {
        setServicios([])
      }
    } catch (error) {
      console.error('Error cargando servicios:', error)
      setServicios([])
    }
  }

  const cargarContrataciones = async () => {
    try {
      // ✅ RUTA CORREGIDA: /users/usuarios/:id/contrataciones
      const response = await api.get(`/users/usuarios/${id}/contrataciones`)

      console.log('📋 Respuesta contrataciones:', response)

      if (response.success) {
        setContrataciones(response.contrataciones || [])
      } else {
        setContrataciones([])
      }
    } catch (error) {
      console.error('Error cargando contrataciones:', error)
      setContrataciones([])
    }
  }

  const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'Fecha no disponible'
    const fecha = new Date(fechaISO)
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  const getEstadoColor = (estado) => {
    const configs = {
      activo: { bg: '#E8F5E9', color: '#4CAF50', text: '✅ Activo' },
      inactivo: { bg: '#FFF3E0', color: '#FF9800', text: '⏸️ Inactivo' },
      pendiente: { bg: '#FFF3E0', color: '#FF9800', text: '⏳ Pendiente' },
      completada: { bg: '#E8F5E9', color: '#4CAF50', text: '✅ Completada' },
      cancelada: { bg: '#FFEBEE', color: '#F44336', text: '❌ Cancelada' }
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
            <p style={{ color: '#666' }}>Cargando datos del cuidador...</p>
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
          <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error || 'Cuidador no encontrado'}</p>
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
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Detalle de Cuidador</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Información completa del cuidador</p>
      </div>

      {/* Información del usuario */}
      <div style={{ background: 'white', borderRadius: '24px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #EC5B13' }}>
            <img
              src={usuario.avatar || 'https://randomuser.me/api/portraits/women/32.jpg'}
              alt={usuario.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.target.src = 'https://randomuser.me/api/portraits/women/32.jpg' }}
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
                <p style={{ fontWeight: '500' }}>🧹 Cuidador</p>
              </div>
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>Fecha registro</span>
                <p style={{ fontWeight: '500' }}>{usuario.created_at ? formatFecha(usuario.created_at) : 'No disponible'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Servicios y contrataciones */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
        {/* Servicios */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📋</span> Servicios Ofrecidos ({servicios.length})
          </h2>
          {servicios.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '20px' }}>No ha creado servicios</p>
          ) : (
            <div>
              {servicios.map((s) => {
                const estado = getEstadoColor(s.estado || s.status)
                return (
                  <div key={s.id} style={{ padding: '12px 0', borderBottom: '1px solid #F0F0F0' }}>
                    <p style={{ fontWeight: '500', margin: 0 }}>{s.titulo || s.title || s.name || 'Servicio'}</p>
                    <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                      💰 ${s.precio || s.price || 0} • {s.duracion || s.duration || '1 hora'}
                    </p>
                    <span style={{ background: estado.bg, color: estado.color, padding: '2px 8px', borderRadius: '20px', fontSize: '10px' }}>
                      {estado.text}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Contrataciones */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📦</span> Contrataciones ({contrataciones.length})
          </h2>
          {contrataciones.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '20px' }}>No tiene contrataciones</p>
          ) : (
            <div>
              {contrataciones.map((c) => {
                const estado = getEstadoColor(c.estado || c.status)
                return (
                  <div key={c.id} style={{ padding: '12px 0', borderBottom: '1px solid #F0F0F0' }}>
                    <p style={{ fontWeight: '500', margin: 0 }}>{c.mascota_nombre || c.servicioTitulo || 'Servicio de cuidado'}</p>
                    <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                      Cliente: {c.dueno_nombre || c.cliente_nombre || 'Cliente'} • {c.fecha ? formatFecha(c.fecha) : 'Fecha no disponible'} {c.hora ? `• ${c.hora}` : ''}
                    </p>
                    <span style={{ background: estado.bg, color: estado.color, padding: '2px 8px', borderRadius: '20px', fontSize: '10px' }}>
                      {estado.text}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default DetalleUsuarioCuidador