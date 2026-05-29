// src/PAGINAS/Administrador/ModeracionGuias.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const ModeracionGuias = () => {
  const navigate = useNavigate()
  const [guias, setGuias] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [filter, setFilter] = useState('todas')
  const [accionLoading, setAccionLoading] = useState(false)

  useEffect(() => {
    const loadGuias = async () => {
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

      await cargarGuias()
    }

    loadGuias()
  }, [])

  const cargarGuias = async () => {
    setLoading(true)
    setError('')

    try {
      // ✅ RUTA CORREGIDA: Usar /guias (sin /admin)
      const response = await api.get('/users/guias')

      console.log('📋 Respuesta guías:', response)

      if (response.success && response.guias) {
        setGuias(response.guias)
      } else {
        setGuias([])
      }
    } catch (error) {
      console.error('Error cargando guías:', error)
      setError('No se pudieron cargar las guías')
      setGuias([])
    } finally {
      setLoading(false)
    }
  }

  const cambiarEstado = async (guiaId, publicada) => {
    setAccionLoading(true)
    try {
      // ✅ RUTA CORREGIDA: Usar /guias/:id (sin /admin)
      await api.put(`/guias/${guiaId}`, { publicada: !publicada })
      await cargarGuias()
      alert(!publicada ? 'Guía publicada exitosamente' : 'Guía despublicada exitosamente')
    } catch (error) {
      console.error('Error cambiando estado:', error)
      alert('Error al cambiar el estado de la guía')
    } finally {
      setAccionLoading(false)
    }
  }

  const eliminarGuia = async (guiaId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta guía?')) {
      setAccionLoading(true)
      try {
        // ✅ RUTA CORREGIDA: Usar /guias/:id (sin /admin)
        await api.delete(`/guias/${guiaId}`)
        await cargarGuias()
        alert('Guía eliminada exitosamente')
      } catch (error) {
        console.error('Error eliminando guía:', error)
        alert('Error al eliminar la guía')
      } finally {
        setAccionLoading(false)
      }
    }
  }

  const guiasFiltradas = guias.filter((g) => {
    const matchBusqueda = (g.titulo || '').toLowerCase().includes(busqueda.toLowerCase()) ||
      (g.autor || '').toLowerCase().includes(busqueda.toLowerCase())
    const matchFilter = filter === 'todas' ||
      (filter === 'publicadas' ? g.publicada : !g.publicada)
    return matchBusqueda && matchFilter
  })

  if (loading) {
    return (
      <>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Moderación de Guías</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Administra y modera las guías de primeros auxilios</p>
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
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Moderación de Guías</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Administra y modera las guías de primeros auxilios</p>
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

      <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 2, minWidth: '250px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px' }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar guías..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ width: '100%', padding: '12px 16px 12px 44px', borderRadius: '40px', border: '1px solid #E0E0E0', fontSize: '14px' }}
          />
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          {[
            { id: 'todas', label: 'Todas', icon: '📚' },
            { id: 'publicadas', label: 'Publicadas', icon: '✅' },
            { id: 'pendientes', label: 'Pendientes', icon: '⏳' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              style={{
                padding: '8px 20px',
                borderRadius: '30px',
                background: filter === f.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5',
                border: 'none',
                color: filter === f.id ? 'white' : '#666',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: filter === f.id ? '600' : '400'
              }}
            >
              <span>{f.icon}</span> {f.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#FEF3E8', borderBottom: '1px solid #F0F0F0' }}>
                <th style={{ padding: '16px', textAlign: 'left' }}>Título</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Categoría</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Autor</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Fecha</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Estado</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {guiasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '60px' }}>
                    <span style={{ fontSize: '48px' }}>📚</span>
                    <p style={{ marginTop: '12px', color: '#666' }}>No hay guías registradas</p>
                  </td>
                </tr>
              ) : (
                guiasFiltradas.map((guia) => (
                  <tr key={guia.id} style={{ borderBottom: '1px solid #F0F0F0' }}>
                    <td style={{ padding: '16px', fontWeight: '500' }}>{guia.titulo}</td>
                    <td style={{ padding: '16px', color: '#666' }}>{guia.categoria}</td>
                    <td style={{ padding: '16px', color: '#666' }}>{guia.autor}</td>
                    <td style={{ padding: '16px', color: '#666' }}>{guia.fechaCreacion}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        background: guia.publicada ? '#E8F5E9' : '#FFF3E0',
                        color: guia.publicada ? '#4CAF50' : '#FF9800',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px'
                      }}>
                        {guia.publicada ? '📗 Publicada' : '📘 Pendiente'}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => cambiarEstado(guia.id, guia.publicada)}
                          disabled={accionLoading}
                          style={{
                            padding: '6px 16px',
                            borderRadius: '20px',
                            border: '1px solid',
                            borderColor: guia.publicada ? '#F44336' : '#4CAF50',
                            background: 'transparent',
                            color: guia.publicada ? '#F44336' : '#4CAF50',
                            cursor: accionLoading ? 'not-allowed' : 'pointer',
                            fontSize: '12px',
                            opacity: accionLoading ? 0.6 : 1
                          }}
                        >
                          {guia.publicada ? 'Despublicar' : 'Publicar'}
                        </button>
                        <button
                          onClick={() => eliminarGuia(guia.id)}
                          disabled={accionLoading}
                          style={{
                            padding: '6px 16px',
                            borderRadius: '20px',
                            border: '1px solid #F44336',
                            background: 'transparent',
                            color: '#F44336',
                            cursor: accionLoading ? 'not-allowed' : 'pointer',
                            fontSize: '12px',
                            opacity: accionLoading ? 0.6 : 1
                          }}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default ModeracionGuias