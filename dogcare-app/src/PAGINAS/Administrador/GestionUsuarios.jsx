// src/PAGINAS/Administrador/GestionUsuarios.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const GestionUsuarios = () => {
  const navigate = useNavigate()
  const [busqueda, setBusqueda] = useState('')
  const [filterRol, setFilterRol] = useState('todos')
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadUsuarios = async () => {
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

      await cargarUsuarios()
    }

    loadUsuarios()
  }, [])

  const cargarUsuarios = async () => {
    setLoading(true)
    setError('')

    try {
      // ✅ Endpoint para obtener todos los usuarios
      const response = await api.get('/users/usuarios')

      console.log('📋 Respuesta usuarios:', response)

      if (response.success && response.users) {
        const usuariosNormalizados = response.users.map(user => ({
          ...user,
          rol: user.role || user.rol,
          role: user.role || user.rol,
          // ✅ Asegurar que el avatar tenga valor por defecto
          avatar: user.avatar || getDefaultAvatar(user.role || user.rol)
        }))
        setUsuarios(usuariosNormalizados)
      } else {
        setError('Error al cargar los usuarios')
      }
    } catch (error) {
      console.error('Error cargando usuarios:', error)
      setError(error.message || 'Error al cargar los usuarios')
    } finally {
      setLoading(false)
    }
  }

  // ✅ Función para obtener avatar por defecto según el rol
  const getDefaultAvatar = (rol) => {
    const defaults = {
      admin: 'https://randomuser.me/api/portraits/men/1.jpg',
      cliente: 'https://randomuser.me/api/portraits/men/32.jpg',
      veterinario: 'https://randomuser.me/api/portraits/men/45.jpg',
      cuidador: 'https://randomuser.me/api/portraits/women/32.jpg'
    }
    return defaults[rol] || 'https://randomuser.me/api/portraits/lego/1.jpg'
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

  const eliminarUsuario = async (usuarioId, nombre) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar al usuario "${nombre}"? Esta acción no se puede deshacer.`)) {
      try {
        const response = await api.delete(`/users/usuarios/${usuarioId}`)

        if (response.success) {
          alert('Usuario eliminado exitosamente')
          await cargarUsuarios()
        } else {
          alert(response.error || 'Error al eliminar el usuario')
        }
      } catch (error) {
        console.error('Error eliminando usuario:', error)
        alert(error.message || 'Error al eliminar el usuario')
      }
    }
  }

  const usuariosFiltrados = usuarios.filter(u => {
    const matchBusqueda = u.name?.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.email?.toLowerCase().includes(busqueda.toLowerCase())
    const matchRol = filterRol === 'todos' || u.rol === filterRol
    return matchBusqueda && matchRol
  })

  if (loading) {
    return (
      <>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Gestión de Usuarios</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Administra todos los usuarios de la plataforma</p>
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
            <p style={{ color: '#666' }}>Cargando usuarios...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Gestión de Usuarios</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Administra todos los usuarios de la plataforma</p>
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

      {/* Filtros y búsqueda */}
      <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 2, minWidth: '250px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px' }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ width: '100%', padding: '12px 16px 12px 44px', borderRadius: '40px', border: '1px solid #E0E0E0', fontSize: '14px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {[
            { id: 'todos', label: 'Todos', icon: '👥' },
            { id: 'cliente', label: 'Clientes', icon: '🐕' },
            { id: 'veterinario', label: 'Veterinarios', icon: '🩺' },
            { id: 'cuidador', label: 'Cuidadores', icon: '🧹' },
            { id: 'admin', label: 'Administradores', icon: '👑' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterRol(f.id)}
              style={{
                padding: '8px 20px',
                borderRadius: '30px',
                background: filterRol === f.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5',
                border: 'none',
                color: filterRol === f.id ? 'white' : '#666',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: filterRol === f.id ? '500' : '400'
              }}
            >
              <span>{f.icon}</span> {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#FEF3E8', borderBottom: '1px solid #F0F0F0' }}>
                <th style={{ padding: '16px', textAlign: 'left' }}>Usuario</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Email</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Teléfono</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Rol</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Fecha Registro</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '60px' }}>
                    <span style={{ fontSize: '48px' }}>🔍</span>
                    <p style={{ marginTop: '12px', color: '#666' }}>No se encontraron usuarios</p>
                  </td>
                </tr>
              ) : (
                usuariosFiltrados.map((usuario, idx) => {
                  const rolBadge = getRolBadge(usuario.rol)
                  return (
                    <tr key={usuario.id || idx} style={{ borderBottom: '1px solid #F0F0F0' }}>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {/* ✅ Imagen del usuario con fallback */}
                          <img
                            src={usuario.avatar || getDefaultAvatar(usuario.rol)}
                            alt={usuario.name}
                            style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.src = getDefaultAvatar(usuario.rol)
                            }}
                          />
                          <span style={{ fontWeight: '500' }}>{usuario.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '16px', color: '#666' }}>{usuario.email}</td>
                      <td style={{ padding: '16px', color: '#666' }}>{usuario.phone || 'No registrado'}</td>
                      <td style={{ padding: '16px' }}>
                        <span style={{ background: rolBadge.bg, color: rolBadge.color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' }}>
                          {rolBadge.icon} {usuario.rol}
                        </span>
                      </td>
                      <td style={{ padding: '16px', color: '#666' }}>
                        {usuario.created_at ? new Date(usuario.created_at).toLocaleDateString() : 'No disponible'}
                      </td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => navigate(`/admin/detalle-usuario/${usuario.rol}/${usuario.id}`)}
                            style={{ padding: '6px 16px', borderRadius: '20px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '12px' }}
                          >
                            Ver
                          </button>
                          <button
                            onClick={() => eliminarUsuario(usuario.id, usuario.name)}
                            style={{ padding: '6px 16px', borderRadius: '20px', border: '1px solid #F44336', background: 'transparent', color: '#F44336', cursor: 'pointer', fontSize: '12px' }}
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resumen */}
      <div style={{ marginTop: '24px', display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
        <div style={{ background: '#FEF3E8', padding: '12px 20px', borderRadius: '30px' }}>
          <span>Total usuarios: <strong>{usuarios.length}</strong></span>
        </div>
      </div>
    </>
  )
}

export default GestionUsuarios