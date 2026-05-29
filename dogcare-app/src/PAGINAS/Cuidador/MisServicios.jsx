// src/PAGINAS/Cuidador/MisServicios.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const MisServicios = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [servicios, setServicios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterEstado, setFilterEstado] = useState('todos')
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas')

  // Categorías para filtrar
  const categorias = [
    { id: 'todas', nombre: 'Todas', icono: '📋' },
    { id: 'paseo', nombre: 'Paseos', icono: '🚶' },
    { id: 'cuidado', nombre: 'Cuidado', icono: '🏠' },
    { id: 'baño', nombre: 'Baño', icono: '🛁' },
    { id: 'adiestramiento', nombre: 'Adiestramiento', icono: '🎓' }
  ]

  useEffect(() => {
    const loadServicios = async () => {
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
      await cargarServicios()
    }

    loadServicios()
  }, [])

  const cargarServicios = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/cuidador/servicios')

      if (response.success && response.servicios) {
        setServicios(response.servicios)
      } else {
        setServicios([])
      }
    } catch (error) {
      console.error('Error cargando servicios:', error)
      setError(error.message || 'Error al cargar los servicios')
      setServicios([])
    } finally {
      setLoading(false)
    }
  }

  const eliminarServicio = async (id, titulo) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar "${titulo}"? Esta acción no se puede deshacer.`)) {
      try {
        const response = await api.delete(`/cuidador/servicios/${id}`)

        if (response.success) {
          await cargarServicios()
          alert('✅ Servicio eliminado exitosamente')
        } else {
          alert(response.error || 'Error al eliminar el servicio')
        }
      } catch (error) {
        console.error('Error eliminando servicio:', error)
        alert(error.message || 'Error al eliminar el servicio')
      }
    }
  }

  const toggleEstado = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === 'activo' ? 'inactivo' : 'activo'

    try {
      const response = await api.put(`/cuidador/servicios/${id}`, {
        estado: nuevoEstado
      })

      if (response.success) {
        await cargarServicios()
        alert(`✅ Servicio ${nuevoEstado === 'activo' ? 'activado' : 'desactivado'} exitosamente`)
      } else {
        alert(response.error || 'Error al cambiar el estado')
      }
    } catch (error) {
      console.error('Error cambiando estado:', error)
      alert(error.message || 'Error al cambiar el estado')
    }
  }

  // Filtrar servicios
  const serviciosFiltrados = servicios.filter(servicio => {
    const matchSearch = servicio.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      servicio.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchEstado = filterEstado === 'todos' || servicio.estado === filterEstado
    const matchCategoria = categoriaSeleccionada === 'todas' || servicio.categoria === categoriaSeleccionada
    return matchSearch && matchEstado && matchCategoria
  })

  // Estadísticas
  const totalServicios = servicios.length
  const serviciosActivos = servicios.filter(s => s.estado === 'activo').length
  const serviciosInactivos = servicios.filter(s => s.estado === 'inactivo').length
  const precioPromedio = servicios.length > 0
    ? servicios.reduce((sum, s) => sum + (s.precio || 0), 0) / servicios.length
    : 0

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  const getCategoriaInfo = (categoria) => {
    const cat = categorias.find(c => c.id === categoria)
    return cat || { icono: '📋', nombre: 'General' }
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
          <p>Cargando servicios...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Mis Servicios</h1>
          <p style={{ fontSize: '14px', color: '#666666' }}>Gestiona los servicios que ofreces</p>
        </div>
        <button
          onClick={() => navigate('/cuidador/crear-servicio')}
          style={{
            padding: '12px 24px',
            borderRadius: '40px',
            border: 'none',
            background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
            color: 'white',
            cursor: 'pointer',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <span>➕</span> Crear nuevo servicio
        </button>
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
      {servicios.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '28px' }}>📋</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#EC5B13', margin: '8px 0 0 0' }}>{totalServicios}</p>
            <p style={{ fontSize: '12px', color: '#666' }}>Total servicios</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '28px' }}>✅</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50', margin: '8px 0 0 0' }}>{serviciosActivos}</p>
            <p style={{ fontSize: '12px', color: '#666' }}>Servicios activos</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '28px' }}>⏸️</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#FF9800', margin: '8px 0 0 0' }}>{serviciosInactivos}</p>
            <p style={{ fontSize: '12px', color: '#666' }}>Servicios inactivos</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '28px' }}>💰</span>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#2196F3', margin: '8px 0 0 0' }}>{formatCOP(precioPromedio)}</p>
            <p style={{ fontSize: '12px', color: '#666' }}>Precio promedio</p>
          </div>
        </div>
      )}

      {/* Filtros y búsqueda */}
      <div style={{ marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar servicio..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '12px 16px 12px 44px', borderRadius: '40px', border: '1px solid #E0E0E0', fontSize: '14px' }}
          />
        </div>

        <select
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
          style={{ padding: '12px 20px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'white', fontSize: '14px', cursor: 'pointer' }}
        >
          <option value="todos">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="inactivo">Inactivos</option>
        </select>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {categorias.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoriaSeleccionada(cat.id)}
              style={{
                padding: '8px 16px',
                borderRadius: '30px',
                border: categoriaSeleccionada === cat.id ? 'none' : '1px solid #E0E0E0',
                background: categoriaSeleccionada === cat.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : 'transparent',
                color: categoriaSeleccionada === cat.id ? 'white' : '#666',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px'
              }}
            >
              <span>{cat.icono}</span> {cat.nombre}
            </button>
          ))}
        </div>
      </div>

      {servicios.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>📋</span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No tienes servicios creados</p>
          <p style={{ fontSize: '13px', color: '#999', marginBottom: '20px' }}>Crea tu primer servicio para empezar a ofrecer tus cuidados</p>
          <button onClick={() => navigate('/cuidador/crear-servicio')} style={{ padding: '10px 24px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer' }}>Crear mi primer servicio</button>
        </div>
      ) : serviciosFiltrados.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '56px' }}>🔍</span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No se encontraron servicios</p>
          <p style={{ fontSize: '13px', color: '#999' }}>Prueba con otros filtros o busca otro término</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
          {serviciosFiltrados.map(servicio => {
            const categoriaInfo = getCategoriaInfo(servicio.categoria)
            return (
              <div key={servicio.id} style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', transition: 'transform 0.2s, box-shadow 0.2s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)' }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid #F0F0F0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '24px' }}>{categoriaInfo.icono}</span>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>{servicio.titulo}</h3>
                    </div>
                    <button
                      onClick={() => toggleEstado(servicio.id, servicio.estado)}
                      style={{
                        background: servicio.estado === 'activo' ? '#E8F5E9' : '#FFF3E0',
                        border: 'none',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: '500',
                        color: servicio.estado === 'activo' ? '#4CAF50' : '#FF9800'
                      }}
                    >
                      {servicio.estado === 'activo' ? '✅ Activo' : '⏸️ Inactivo'}
                    </button>
                  </div>
                  <p style={{ fontSize: '13px', color: '#666', lineHeight: '1.5', marginBottom: '12px' }}>{servicio.descripcion}</p>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: '#666', flexWrap: 'wrap' }}>
                    <span>💰 <strong>{formatCOP(servicio.precio)}</strong></span>
                    <span>⏰ {servicio.duracion}</span>
                    <span>📁 {categoriaInfo.nombre}</span>
                  </div>
                </div>
                <div style={{ padding: '16px 20px', display: 'flex', gap: '12px', background: '#FAFAFA' }}>
                  <button onClick={() => navigate(`/cuidador/editar-servicio/${servicio.id}`)} style={{ flex: 1, padding: '8px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>✏️ Editar</button>
                  <button onClick={() => eliminarServicio(servicio.id, servicio.titulo)} style={{ flex: 1, padding: '8px', borderRadius: '30px', border: '1px solid #F44336', background: 'transparent', color: '#F44336', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>🗑️ Eliminar</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Resumen */}
      {servicios.length > 0 && (
        <div style={{ marginTop: '24px', padding: '16px', background: '#FEF3E8', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '13px', color: '#666' }}>Mostrando <strong>{serviciosFiltrados.length}</strong> de <strong>{servicios.length}</strong> servicios</span>
          </div>
          <div>
            <span style={{ fontSize: '13px', color: '#EC5B13' }}>💡 Tip: Los servicios inactivos no se muestran a los clientes</span>
          </div>
        </div>
      )}
    </>
  )
}

export default MisServicios