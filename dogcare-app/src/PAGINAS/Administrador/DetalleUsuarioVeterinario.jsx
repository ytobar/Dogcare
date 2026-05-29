// src/PAGINAS/Administrador/DetalleUsuarioVeterinario.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const DetalleUsuarioVeterinario = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [usuario, setUsuario] = useState(null)
  const [pacientes, setPacientes] = useState([])
  const [citas, setCitas] = useState([])
  const [guias, setGuias] = useState([])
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
      await cargarPacientes()
      await cargarCitas()
      await cargarGuias()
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

  const cargarPacientes = async () => {
    try {
      // ✅ RUTA CORREGIDA: /users/usuarios/:id/pacientes
      const response = await api.get(`/users/usuarios/${id}/pacientes`)

      console.log('📋 Respuesta pacientes:', response)

      if (response.success && response.pacientes) {
        setPacientes(response.pacientes)
      } else {
        setPacientes([])
      }
    } catch (error) {
      console.error('Error cargando pacientes:', error)
      setPacientes([])
    }
  }

  const cargarCitas = async () => {
    try {
      // ✅ RUTA CORREGIDA: /users/usuarios/:id/citas-veterinario
      const response = await api.get(`/users/usuarios/${id}/citas-veterinario`)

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

  const cargarGuias = async () => {
    try {
      // ✅ RUTA CORREGIDA: /users/usuarios/:id/guias
      const response = await api.get(`/users/usuarios/${id}/guias`)

      console.log('📋 Respuesta guías:', response)

      if (response.success && response.guides) {
        setGuias(response.guides)
      } else {
        setGuias([])
      }
    } catch (error) {
      console.error('Error cargando guías:', error)
      setGuias([])
    }
  }

  const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'Fecha no disponible'
    const fecha = new Date(fechaISO)
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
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
            <p style={{ color: '#666' }}>Cargando datos del veterinario...</p>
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
          <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error || 'Veterinario no encontrado'}</p>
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
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Detalle de Veterinario</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Información completa del veterinario</p>
      </div>

      {/* Información del usuario */}
      <div style={{ background: 'white', borderRadius: '24px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #EC5B13' }}>
            <img
              src={usuario.avatar || 'https://randomuser.me/api/portraits/men/45.jpg'}
              alt={usuario.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.target.src = 'https://randomuser.me/api/portraits/men/45.jpg' }}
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
                <p style={{ fontWeight: '500' }}>🩺 Veterinario</p>
              </div>
              <div>
                <span style={{ fontSize: '12px', color: '#999' }}>Fecha registro</span>
                <p style={{ fontWeight: '500' }}>{usuario.created_at ? formatFecha(usuario.created_at) : 'No disponible'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas en 3 columnas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* Pacientes */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🐕</span> Pacientes ({pacientes.length})
          </h2>
          {pacientes.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '20px' }}>No tiene pacientes registrados</p>
          ) : (
            <div>
              {pacientes.map(p => (
                <div key={p.id} style={{ padding: '8px 0', borderBottom: '1px solid #F0F0F0' }}>
                  <p style={{ fontWeight: '500', margin: 0 }}>{p.name || p.nombre}</p>
                  <p style={{ fontSize: '12px', color: '#666', margin: '2px 0 0 0' }}>
                    {p.breed ? `${p.breed} • ` : ''}{p.age ? `${p.age} años` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Citas */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📅</span> Citas ({citas.length})
          </h2>
          {citas.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '20px' }}>No tiene citas registradas</p>
          ) : (
            <div>
              {citas.map(c => (
                <div key={c.id} style={{ padding: '8px 0', borderBottom: '1px solid #F0F0F0' }}>
                  <p style={{ fontWeight: '500', margin: 0 }}>{c.mascota_nombre || c.pet_name || 'Mascota'}</p>
                  <p style={{ fontSize: '12px', color: '#666', margin: '2px 0 0 0' }}>
                    {c.fecha || formatFecha(c.appointment_date)} • {c.hora || ''} • {c.status === 'completada' ? '✅ Completada' : c.status === 'pendiente' ? '⏳ Pendiente' : c.status}
                  </p>
                  <p style={{ fontSize: '11px', color: '#999', margin: '2px 0 0 0' }}>
                    Cliente: {c.cliente_nombre || c.owner_name || 'No registrado'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Guías */}
        <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📚</span> Guías ({guias.length})
          </h2>
          {guias.length === 0 ? (
            <p style={{ color: '#666', textAlign: 'center', padding: '20px' }}>No ha creado guías</p>
          ) : (
            <div>
              {guias.map(g => (
                <div key={g.id} style={{ padding: '8px 0', borderBottom: '1px solid #F0F0F0' }}>
                  <p style={{ fontWeight: '500', margin: 0 }}>{g.titulo || g.title}</p>
                  <p style={{ fontSize: '12px', margin: '2px 0 0 0' }}>
                    {g.publicada ? (
                      <span style={{ color: '#4CAF50' }}>✅ Publicada</span>
                    ) : (
                      <span style={{ color: '#FF9800' }}>📝 Borrador</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default DetalleUsuarioVeterinario