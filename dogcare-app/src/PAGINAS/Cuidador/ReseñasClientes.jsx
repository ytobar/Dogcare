// src/PAGINAS/Cuidador/ReseñasClientes.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const ReseñasClientes = () => {
  const navigate = useNavigate()
  const [reseñas, setReseñas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [respondiendo, setRespondiendo] = useState(null)
  const [respuestaText, setRespuestaText] = useState('')

  // Nuevos estados para las características faltantes
  const [filtroEstrella, setFiltroEstrella] = useState(null) // null = todos, 1-5 = filtro
  const [mostrarNoLeidas, setMostrarNoLeidas] = useState(false)

  useEffect(() => {
    const loadReseñas = async () => {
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

      await cargarReseñas()
    }

    loadReseñas()
  }, [])

  const cargarReseñas = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/cuidador/resenas')

      if (response.success && response.resenas) {
        // Asegurar que cada reseña tenga el campo 'leida'
        const reseñasConLeida = response.resenas.map(res => ({
          ...res,
          leida: res.leida || false
        }))
        setReseñas(reseñasConLeida)
      } else {
        setReseñas([])
      }
    } catch (error) {
      console.error('Error cargando reseñas:', error)
      setError(error.message || 'Error al cargar las reseñas')
      setReseñas([])
    } finally {
      setLoading(false)
    }
  }

  const enviarRespuesta = async (resenaId) => {
    if (!respuestaText.trim()) {
      alert('Por favor escribe una respuesta')
      return
    }

    try {
      const response = await api.post(`/cuidador/resenas/${resenaId}/responder`, {
        respuesta: respuestaText
      })

      if (response.success) {
        await cargarReseñas()
        setRespondiendo(null)
        setRespuestaText('')
        alert('✅ Respuesta enviada exitosamente')
      } else {
        alert(response.error || 'Error al enviar la respuesta')
      }
    } catch (error) {
      console.error('Error enviando respuesta:', error)
      alert(error.message || 'Error al enviar la respuesta')
    }
  }

  // Marcar reseña como leída
  const marcarComoLeida = async (resenaId) => {
    try {
      const response = await api.patch(`/cuidador/resenas/${resenaId}/leida`, {
        leida: true
      })

      if (response.success) {
        // Actualizar estado local
        setReseñas(prevReseñas =>
          prevReseñas.map(res =>
            res.id === resenaId ? { ...res, leida: true } : res
          )
        )
      } else {
        console.error('Error al marcar como leída')
      }
    } catch (error) {
      console.error('Error marcando como leída:', error)
    }
  }

  // Filtrar reseñas
  const reseñasFiltradas = reseñas.filter(res => {
    // Filtro por calificación
    if (filtroEstrella !== null && Math.floor(res.calificacion) !== filtroEstrella) {
      return false
    }
    // Filtro por no leídas
    if (mostrarNoLeidas && res.leida) {
      return false
    }
    return true
  })

  const promedioCalificacion = reseñas.length > 0
    ? (reseñas.reduce((sum, r) => sum + r.calificacion, 0) / reseñas.length).toFixed(1)
    : 0

  const totalReseñas = reseñas.length
  const reseñasNoLeidas = reseñas.filter(r => !r.leida).length

  const porcentajePorEstrella = (star) => {
    if (totalReseñas === 0) return 0
    const count = reseñas.filter(r => Math.floor(r.calificacion) === star).length
    return (count / totalReseñas) * 100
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
          <p>Cargando reseñas...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>
          Reseñas de Clientes
        </h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>
          Lo que opinan los clientes sobre tus servicios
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

      {/* Resumen de estadísticas */}
      <div style={{
        background: 'linear-gradient(135deg, #FFF5F0, white)',
        borderRadius: '24px',
        padding: '24px',
        marginBottom: '32px',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '48px', fontWeight: '800', color: '#EC5B13', margin: 0 }}>
            {promedioCalificacion}
          </p>
          <div style={{ fontSize: '20px', color: '#FFB800' }}>
            {'★'.repeat(Math.floor(promedioCalificacion))}
            {'☆'.repeat(5 - Math.floor(promedioCalificacion))}
          </div>
          <p style={{ fontSize: '13px', color: '#666', marginTop: '8px' }}>
            Basado en {totalReseñas} reseñas
          </p>
          {reseñasNoLeidas > 0 && (
            <div style={{
              marginTop: '8px',
              padding: '4px 12px',
              background: '#FFE0E0',
              borderRadius: '20px',
              fontSize: '12px',
              color: '#D32F2F'
            }}>
              📬 {reseñasNoLeidas} no leída{reseñasNoLeidas !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {[5, 4, 3, 2, 1].map(star => (
            <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '14px' }}>{star} ★</span>
              <div style={{ width: '150px', height: '6px', background: '#F0F0F0', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{
                  width: `${porcentajePorEstrella(star)}%`,
                  height: '100%',
                  background: '#FFB800',
                  borderRadius: '3px'
                }} />
              </div>
              <span style={{ fontSize: '12px', color: '#666' }}>
                {reseñas.filter(r => Math.floor(r.calificacion) === star).length}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Filtros - NUEVA CARACTERÍSTICA */}
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '16px 20px',
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#666' }}>⭐ Filtrar por:</span>
          <button
            onClick={() => setFiltroEstrella(null)}
            style={{
              padding: '6px 16px',
              borderRadius: '20px',
              border: filtroEstrella === null ? '2px solid #EC5B13' : '1px solid #E0E0E0',
              background: filtroEstrella === null ? '#FFF5F0' : 'transparent',
              color: filtroEstrella === null ? '#EC5B13' : '#666',
              cursor: 'pointer',
              fontSize: '13px',
              transition: 'all 0.2s'
            }}
          >
            Todas
          </button>
          {[5, 4, 3, 2, 1].map(star => (
            <button
              key={star}
              onClick={() => setFiltroEstrella(filtroEstrella === star ? null : star)}
              style={{
                padding: '6px 16px',
                borderRadius: '20px',
                border: filtroEstrella === star ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                background: filtroEstrella === star ? '#FFF5F0' : 'transparent',
                color: filtroEstrella === star ? '#EC5B13' : '#666',
                cursor: 'pointer',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.2s'
              }}
            >
              {star} {star === 1 ? '★' : '★'}
            </button>
          ))}
        </div>

        <button
          onClick={() => setMostrarNoLeidas(!mostrarNoLeidas)}
          style={{
            padding: '6px 16px',
            borderRadius: '20px',
            border: mostrarNoLeidas ? '2px solid #EC5B13' : '1px solid #E0E0E0',
            background: mostrarNoLeidas ? '#FFF5F0' : 'transparent',
            color: mostrarNoLeidas ? '#EC5B13' : '#666',
            cursor: 'pointer',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          📬 {mostrarNoLeidas ? 'Mostrando no leídas' : 'Ver no leídas'}
          {reseñasNoLeidas > 0 && !mostrarNoLeidas && (
            <span style={{
              background: '#EC5B13',
              color: 'white',
              borderRadius: '12px',
              padding: '2px 8px',
              fontSize: '11px',
              marginLeft: '4px'
            }}>
              {reseñasNoLeidas}
            </span>
          )}
        </button>
      </div>

      {/* Resultados del filtro */}
      {filtroEstrella !== null && (
        <div style={{
          padding: '8px 16px',
          marginBottom: '16px',
          background: '#FFF5F0',
          borderRadius: '12px',
          fontSize: '13px',
          color: '#EC5B13',
          display: 'inline-block'
        }}>
          Mostrando reseñas de {filtroEstrella} estrella{filtroEstrella !== 1 ? 's' : ''}
        </div>
      )}

      {reseñasFiltradas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>
            {filtroEstrella !== null || mostrarNoLeidas ? '🔍' : '⭐'}
          </span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>
            {filtroEstrella !== null || mostrarNoLeidas
              ? 'No hay reseñas con estos filtros'
              : 'Aún no tienes reseñas'
            }
          </p>
          <p style={{ fontSize: '13px', color: '#999' }}>
            {filtroEstrella !== null || mostrarNoLeidas
              ? 'Intenta cambiar los filtros'
              : 'Cuando completes servicios, los clientes podrán calificarte'
            }
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {reseñasFiltradas.map(res => (
            <div
              key={res.id}
              style={{
                background: 'white',
                borderRadius: '20px',
                padding: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                borderLeft: !res.leida ? '4px solid #EC5B13' : 'none',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: '600' }}>{res.cliente_nombre || res.clienteNombre}</span>
                    <div style={{ fontSize: '14px', color: '#FFB800' }}>
                      {'★'.repeat(res.calificacion)}{'☆'.repeat(5 - res.calificacion)}
                    </div>
                    {!res.leida && (
                      <span style={{
                        background: '#EC5B13',
                        color: 'white',
                        padding: '2px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: '500'
                      }}>
                        Nueva
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>{res.fecha}</p>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {/* Botón marcar como leída - NUEVA CARACTERÍSTICA */}
                  {!res.leida && (
                    <button
                      onClick={() => marcarComoLeida(res.id)}
                      style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        border: '1px solid #E0E0E0',
                        background: 'white',
                        cursor: 'pointer',
                        fontSize: '11px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title="Marcar como leída"
                    >
                      📖 Marcar leída
                    </button>
                  )}
                  <span style={{
                    background: res.aprobada ? '#E8F5E9' : '#FFF3E0',
                    color: res.aprobada ? '#4CAF50' : '#FF9800',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: '500'
                  }}>
                    {res.aprobada ? '✓ Publicada' : '⏳ Pendiente'}
                  </span>
                </div>
              </div>
              <p style={{ fontSize: '14px', color: '#666', lineHeight: '1.5' }}>{res.comentario}</p>

              {res.respuesta ? (
                <div style={{ marginTop: '12px', padding: '12px', background: '#F9F9F9', borderRadius: '12px' }}>
                  <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>Tu respuesta:</p>
                  <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>{res.respuesta}</p>
                </div>
              ) : (
                respondiendo === res.id ? (
                  <div style={{ marginTop: '12px' }}>
                    <textarea
                      rows="2"
                      value={respuestaText}
                      onChange={(e) => setRespuestaText(e.target.value)}
                      placeholder="Escribe tu respuesta..."
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '13px', resize: 'vertical' }}
                    />
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <button
                        onClick={() => setRespondiendo(null)}
                        style={{ padding: '6px 16px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer', fontSize: '12px' }}
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => enviarRespuesta(res.id)}
                        style={{ padding: '6px 16px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer', fontSize: '12px' }}
                      >
                        Enviar respuesta
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setRespondiendo(res.id)}
                    style={{ marginTop: '12px', padding: '6px 16px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '12px' }}
                  >
                    Responder reseña
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export default ReseñasClientes