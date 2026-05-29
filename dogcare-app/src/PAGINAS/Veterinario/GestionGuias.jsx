// src/PAGINAS/Veterinario/GestionGuias.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { vetApi } from '../../utils/api'  // ← IMPORTAR vetApi

const GestionGuias = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('todas')
  const [user, setUser] = useState(null)
  const [guias, setGuias] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadGuias = async () => {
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
      await cargarGuias()
    }

    loadGuias()
  }, [])

  const cargarGuias = async () => {
    setLoading(true)
    setError('')

    try {
      // ✅ USAR vetApi EN LUGAR DE api
      const response = await vetApi.get('/guias')

      if (response.success && response.guias) {
        setGuias(response.guias)
      } else {
        setGuias([])
      }
    } catch (error) {
      console.error('Error cargando guías:', error)
      setGuias([])
    } finally {
      setLoading(false)
    }
  }

  const handleEliminar = async (id, titulo) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar la guía "${titulo}"?`)) {
      try {
        // ✅ USAR vetApi EN LUGAR DE api
        const response = await vetApi.delete(`/guias/${id}`)

        if (response.success) {
          await cargarGuias()
          alert('Guía eliminada exitosamente')
        } else {
          alert(response.error || 'Error al eliminar la guía')
        }
      } catch (error) {
        console.error('Error eliminando guía:', error)
        alert('Error al eliminar la guía')
      }
    }
  }

  const handlePublicar = async (id) => {
    try {
      // ✅ USAR vetApi EN LUGAR DE api
      const response = await vetApi.put(`/guias/${id}/publicar`)

      if (response.success) {
        await cargarGuias()
        alert('Guía publicada exitosamente')
      } else {
        alert(response.error || 'Error al publicar la guía')
      }
    } catch (error) {
      console.error('Error publicando guía:', error)
      alert('Error al publicar la guía')
    }
  }

  const getCategoriaInfo = (categoria) => {
    const info = {
      heridas: { nombre: 'Heridas', icono: '🩹', color: '#F44336', bg: '#FFEBEE' },
      intoxicacion: { nombre: 'Intoxicación', icono: '⚠️', color: '#FF9800', bg: '#FFF3E0' },
      rcp: { nombre: 'RCP', icono: '❤️', color: '#E91E63', bg: '#FCE4EC' },
      'golpe-calor': { nombre: 'Golpe de calor', icono: '🌡️', color: '#2196F3', bg: '#E3F2FD' },
      convulsiones: { nombre: 'Convulsiones', icono: '⚡', color: '#9C27B0', bg: '#F3E5F5' }
    }
    return info[categoria] || { nombre: categoria, icono: '📚', color: '#666', bg: '#F5F5F5' }
  }

  const guiasFiltradas = guias.filter(g => {
    const matchBusqueda = g.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchFilter = filter === 'todas' || g.categoria === filter
    return matchBusqueda && matchFilter
  })

  const totalGuias = guias.length
  const publicadas = guias.filter(g => g.publicada).length
  const borradores = guias.filter(g => !g.publicada).length
  const totalVisitas = guias.reduce((sum, g) => sum + (g.visitas || 0), 0)

  if (loading) {
    return (
      <>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Gestión de Guías</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Administra las guías de primeros auxilios</p>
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
            <p>Cargando guías...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Gestión de Guías</h1>
            <p style={{ fontSize: '16px', color: '#666666' }}>Administra las guías de primeros auxilios</p>
          </div>
          <button onClick={() => navigate('/veterinario/crear-guia')} style={{ padding: '12px 28px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>+</span> Crear nueva guía
          </button>
        </div>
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #EC5B13' }}>
          <span style={{ fontSize: '28px' }}>📚</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#EC5B13', margin: '8px 0 0 0' }}>{totalGuias}</p>
          <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Total guías</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #4CAF50' }}>
          <span style={{ fontSize: '28px' }}>✅</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50', margin: '8px 0 0 0' }}>{publicadas}</p>
          <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Publicadas</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #FF9800' }}>
          <span style={{ fontSize: '28px' }}>📝</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#FF9800', margin: '8px 0 0 0' }}>{borradores}</p>
          <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Borradores</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #2196F3' }}>
          <span style={{ fontSize: '28px' }}>👁️</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#2196F3', margin: '8px 0 0 0' }}>{totalVisitas}</p>
          <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Total visitas</p>
        </div>
      </div>

      {/* Buscador y filtros */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <span style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px' }}>🔍</span>
          <input type="text" placeholder="Buscar guías por título o descripción..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '100%', padding: '14px 20px 14px 48px', borderRadius: '40px', border: '1px solid #E0E0E0', fontSize: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }} />
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {[
            { id: 'todas', nombre: 'Todas', icono: '📚', count: totalGuias },
            { id: 'heridas', nombre: 'Heridas', icono: '🩹', count: guias.filter(g => g.categoria === 'heridas').length },
            { id: 'intoxicacion', nombre: 'Intoxicación', icono: '⚠️', count: guias.filter(g => g.categoria === 'intoxicacion').length },
            { id: 'rcp', nombre: 'RCP', icono: '❤️', count: guias.filter(g => g.categoria === 'rcp').length },
            { id: 'golpe-calor', nombre: 'Golpe de calor', icono: '🌡️', count: guias.filter(g => g.categoria === 'golpe-calor').length },
            { id: 'convulsiones', nombre: 'Convulsiones', icono: '⚡', count: guias.filter(g => g.categoria === 'convulsiones').length }
          ].map(cat => (
            <button key={cat.id} onClick={() => setFilter(cat.id)} style={{ padding: '8px 20px', borderRadius: '40px', background: filter === cat.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5', border: 'none', color: filter === cat.id ? 'white' : '#666', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: filter === cat.id ? '600' : '400' }}>
              <span>{cat.icono}</span> {cat.nombre}
              <span style={{ background: filter === cat.id ? 'rgba(255,255,255,0.2)' : '#E0E0E0', padding: '2px 8px', borderRadius: '20px', fontSize: '11px' }}>{cat.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Lista de guías */}
      {guiasFiltradas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '32px' }}>
          <span style={{ fontSize: '80px' }}>📚</span>
          <p style={{ fontSize: '18px', color: '#666', marginTop: '20px' }}>No se encontraron guías</p>
          <p style={{ fontSize: '14px', color: '#999' }}>Comienza creando tu primera guía</p>
          <button onClick={() => navigate('/veterinario/crear-guia')} style={{ marginTop: '20px', padding: '12px 28px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '500' }}>+ Crear primera guía</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '20px' }}>
          {guiasFiltradas.map(guia => {
            const catInfo = getCategoriaInfo(guia.categoria)
            return (
              <div key={guia.id} style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', transition: 'transform 0.2s, box-shadow 0.2s' }} onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.12)'; }} onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; }}>
                <div style={{ padding: '16px 20px', background: `linear-gradient(135deg, ${catInfo.bg}, white)`, borderBottom: `1px solid ${catInfo.color}20`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '48px', height: '48px', background: `${catInfo.color}15`, borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '28px' }}>{guia.icono || catInfo.icono}</span></div>
                    <div><h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>{guia.titulo}</h3><div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}><span style={{ background: `${catInfo.color}20`, color: catInfo.color, padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '500' }}>{catInfo.icono} {catInfo.nombre}</span></div></div>
                  </div>
                  <div style={{ textAlign: 'right' }}><span style={{ fontSize: '20px', fontWeight: '700', color: '#EC5B13' }}>{guia.visitas || 0}</span><p style={{ fontSize: '10px', color: '#999', margin: 0 }}>visitas</p></div>
                </div>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid #F0F0F0' }}>
                  <p style={{ fontSize: '13px', color: '#666', margin: '0 0 12px 0', lineHeight: '1.5' }}>{guia.descripcion}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ fontSize: '12px', color: '#999' }}>📅 {guia.fechaCreacion}</span></div>
                    {guia.publicada ? <span style={{ background: '#E8F5E9', color: '#4CAF50', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '500' }}>✅ Publicada</span> : <span style={{ background: '#FFF3E0', color: '#FF9800', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '500' }}>📝 Borrador</span>}
                  </div>
                </div>
                <div style={{ padding: '16px 20px', display: 'flex', gap: '12px', background: '#FAFAFA' }}>
                  <button onClick={() => navigate(`/veterinario/editar-guia/${guia.id}`)} style={{ flex: 1, padding: '10px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontWeight: '500', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>✏️ Editar</button>
                  {!guia.publicada && <button onClick={() => handlePublicar(guia.id)} style={{ flex: 1, padding: '10px', borderRadius: '30px', border: 'none', background: '#4CAF50', color: 'white', cursor: 'pointer', fontWeight: '500', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>📢 Publicar</button>}
                  <button onClick={() => handleEliminar(guia.id, guia.titulo)} style={{ flex: 1, padding: '10px', borderRadius: '30px', border: '1px solid #F44336', background: 'transparent', color: '#F44336', cursor: 'pointer', fontWeight: '500', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>🗑 Eliminar</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

export default GestionGuias