// src/PAGINAS/Veterinario/BuscarPacientes.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { vetApi } from '../../utils/api'

const BuscarPacientes = () => {
  const navigate = useNavigate()
  const [busqueda, setBusqueda] = useState('')
  const [filter, setFilter] = useState('todos')
  const [user, setUser] = useState(null)
  const [pacientes, setPacientes] = useState([])
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    saludables: 0,
    requierenAtencion: 0,
    estadoCritico: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadPacientes = async () => {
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
      await cargarPacientes()
    }

    loadPacientes()
  }, [])

  const cargarPacientes = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await vetApi.get('/pacientes')

      console.log('📡 Respuesta pacientes:', response)

      if (response.success && response.pacientes) {
        setPacientes(response.pacientes)
        if (response.estadisticas) {
          setEstadisticas(response.estadisticas)
        }
      } else {
        setPacientes([])
      }
    } catch (error) {
      console.error('Error cargando pacientes:', error)
      setError(error.message || 'Error al cargar los pacientes')
      setPacientes([])
    } finally {
      setLoading(false)
    }
  }

  const getEstadoConfig = (estadoSalud) => {
    const configs = {
      'Saludable': { label: 'Saludable', color: '#4CAF50', bg: '#E8F5E9', icon: '✅' },
      'Requiere atención': { label: 'Requiere atención', color: '#FF9800', bg: '#FFF3E0', icon: '⚠️' },
      'Seguimiento': { label: 'Seguimiento', color: '#2196F3', bg: '#E3F2FD', icon: '📋' }
    }
    return configs[estadoSalud] || configs['Saludable']
  }

  const pacientesFiltrados = pacientes.filter(p => {
    const matchBusqueda = p.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.dueno?.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.raza?.toLowerCase().includes(busqueda.toLowerCase())

    let matchFilter = true
    if (filter === 'saludable') {
      matchFilter = p.estadoSalud === 'Saludable'
    } else if (filter === 'atencion') {
      matchFilter = p.estadoSalud === 'Requiere atención'
    } else if (filter === 'critico') {
      matchFilter = p.estadoSalud === 'Seguimiento'
    }

    return matchBusqueda && matchFilter
  })

  const getNombreVeterinario = () => {
    if (user) return user.name?.split(' ')[0] || 'Veterinario'
    return 'Veterinario'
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
          <p>Cargando pacientes...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>
          Buscar Pacientes
        </h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>
          Hola, {getNombreVeterinario()} 👋. Gestiona el historial de tus pacientes
        </p>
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

      {/* Barra de búsqueda y filtros */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <span style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', fontSize: '20px' }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar por nombre, dueño o raza..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{
              width: '100%',
              padding: '16px 20px 16px 52px',
              borderRadius: '50px',
              border: '1px solid #E0E0E0',
              fontSize: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}
          />
        </div>

        {/* Filtros por estado */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {[
            { id: 'todos', label: 'Todos', icon: '📋', count: estadisticas.total },
            { id: 'saludable', label: 'Saludables', icon: '✅', count: estadisticas.saludables, color: '#4CAF50' },
            { id: 'atencion', label: 'Requieren atención', icon: '⚠️', count: estadisticas.requierenAtencion, color: '#FF9800' },
            { id: 'critico', label: 'Seguimiento', icon: '📋', count: estadisticas.estadoCritico, color: '#2196F3' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              style={{
                padding: '10px 20px',
                borderRadius: '40px',
                background: filter === f.id ? (f.color ? `linear-gradient(135deg, ${f.color}, ${f.color}dd)` : 'linear-gradient(135deg, #EC5B13, #FF8A42)') : '#F5F5F5',
                border: 'none',
                color: filter === f.id ? 'white' : '#666',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: filter === f.id ? '600' : '400',
                transition: 'all 0.2s'
              }}
            >
              <span>{f.icon}</span> {f.label}
              <span style={{
                background: filter === f.id ? 'rgba(255,255,255,0.2)' : '#E0E0E0',
                padding: '2px 8px',
                borderRadius: '20px',
                fontSize: '11px',
                marginLeft: '4px'
              }}>
                {f.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Resultados */}
      {pacientesFiltrados.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '32px' }}>
          <span style={{ fontSize: '80px' }}>🔍</span>
          <p style={{ fontSize: '18px', color: '#666', marginTop: '20px' }}>No se encontraron pacientes</p>
          <p style={{ fontSize: '14px', color: '#999' }}>Cuando los clientes agenden citas, aparecerán aquí</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '20px' }}>
          {pacientesFiltrados.map(paciente => {
            const estado = getEstadoConfig(paciente.estadoSalud || 'Saludable')
            return (
              <div key={paciente.id} style={{
                background: 'white',
                borderRadius: '24px',
                overflow: 'hidden',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                cursor: 'pointer',
                borderLeft: `4px solid ${estado.color}`
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-4px)'
                  e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.12)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'
                }}>
                {/* Header con imagen y estado */}
                <div style={{ padding: '20px', display: 'flex', gap: '16px', borderBottom: '1px solid #F0F0F0' }}>
                  <div style={{ position: 'relative' }}>
                    <div style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      overflow: 'hidden',
                      border: `3px solid ${estado.color}`,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}>
                      <img
                        src={paciente.foto || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop'}
                        alt={paciente.nombre}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop' }}
                      />
                    </div>
                    <div style={{
                      position: 'absolute',
                      bottom: '0',
                      right: '0',
                      background: estado.color,
                      borderRadius: '50%',
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid white'
                    }}>
                      <span style={{ fontSize: '12px' }}>{estado.icon}</span>
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>{paciente.nombre}</h3>
                        <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>{paciente.raza} • {paciente.edad} • {paciente.peso} kg</p>
                      </div>
                      <span style={{ background: estado.bg, color: estado.color, padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '500' }}>
                        {estado.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Información del dueño */}
                <div style={{ padding: '12px 20px', background: '#F9F9F9', borderBottom: '1px solid #F0F0F0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>👤</span>
                      <span style={{ fontSize: '13px', color: '#333' }}>{paciente.dueno}</span>
                    </div>
                    <div style={{ width: '4px', height: '4px', background: '#CCC', borderRadius: '50%' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>📞</span>
                      <span style={{ fontSize: '13px', color: '#666' }}>{paciente.telefono || 'No registrado'}</span>
                    </div>
                    <div style={{ width: '4px', height: '4px', background: '#CCC', borderRadius: '50%' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>📧</span>
                      <span style={{ fontSize: '13px', color: '#666' }}>{paciente.email || 'No registrado'}</span>
                    </div>
                  </div>
                </div>

                {/* Información médica */}
                <div style={{ padding: '12px 20px', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F0F0F0' }}>
                  <div style={{ textAlign: 'center', flex: 1 }}>
                    <p style={{ fontSize: '20px', fontWeight: '700', color: '#EC5B13', margin: 0 }}>{paciente.totalCitas || 0}</p>
                    <p style={{ fontSize: '11px', color: '#666', margin: '4px 0 0 0' }}>Citas totales</p>
                  </div>
                  <div style={{ width: '1px', background: '#E0E0E0' }} />
                  <div style={{ textAlign: 'center', flex: 1 }}>
                    <p style={{ fontSize: '13px', fontWeight: '500', color: '#333', margin: 0 }}>{paciente.ultimaCita || 'No registrada'}</p>
                    <p style={{ fontSize: '11px', color: '#666', margin: '4px 0 0 0' }}>Última visita</p>
                  </div>
                  <div style={{ width: '1px', background: '#E0E0E0' }} />
                  <div style={{ textAlign: 'center', flex: 1 }}>
                    <p style={{ fontSize: '13px', fontWeight: '500', color: paciente.alergias !== 'Ninguna' ? '#F44336' : '#4CAF50', margin: 0 }}>
                      {paciente.alergias !== 'Ninguna' ? '⚠️ Alergias' : '✓ Sin alergias'}
                    </p>
                    <p style={{ fontSize: '11px', color: '#666', margin: '4px 0 0 0' }}>Estado médico</p>
                  </div>
                </div>

                {/* Botones de acción */}
                <div style={{ padding: '16px 20px', display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => navigate(`/veterinario/perfil-mascota/${paciente.id}`)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '30px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                      color: 'white',
                      cursor: 'pointer',
                      fontWeight: '500',
                      fontSize: '13px',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                  >
                    📋 Ver perfil completo
                  </button>
                  <button
                    onClick={() => navigate(`/veterinario/nuevo-diagnostico/${paciente.id}`)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      borderRadius: '30px',
                      border: '1px solid #EC5B13',
                      background: 'transparent',
                      color: '#EC5B13',
                      cursor: 'pointer',
                      fontWeight: '500',
                      fontSize: '13px',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = '#EC5B13'
                      e.currentTarget.style.color = 'white'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'transparent'
                      e.currentTarget.style.color = '#EC5B13'
                    }}
                  >
                    ✏️ Nuevo diagnóstico
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Resumen rápido */}
      <div style={{ marginTop: '32px', padding: '20px', background: 'white', borderRadius: '24px', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px', textAlign: 'center' }}>
        <div>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#EC5B13', margin: 0 }}>{estadisticas.total}</p>
          <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>Pacientes totales</p>
        </div>
        <div>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50', margin: 0 }}>{estadisticas.saludables}</p>
          <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>Saludables</p>
        </div>
        <div>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#FF9800', margin: 0 }}>{estadisticas.requierenAtencion}</p>
          <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>Requieren atención</p>
        </div>
        <div>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#2196F3', margin: 0 }}>{estadisticas.estadoCritico}</p>
          <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>Seguimiento</p>
        </div>
      </div>
    </>
  )
}

export default BuscarPacientes