// src/PAGINAS/Cuidador/HistorialActividades.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../utils/api'

const HistorialActividades = () => {
  const navigate = useNavigate()
  const [actividades, setActividades] = useState([])
  const [filtro, setFiltro] = useState('todas')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    completadas: 0,
    pendientes: 0,
    horasTotales: 0,
    promedioHoras: 0
  })

  useEffect(() => {
    const loadActividades = async () => {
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

      await cargarActividades()
    }

    loadActividades()
  }, [])

  const cargarActividades = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/cuidador/actividades')

      if (response.success && response.actividades) {
        const actividadesData = response.actividades.map(act => ({
          ...act,
          fechaObj: new Date(act.fecha.split('/').reverse().join('-')),
          fechaFormateada: act.fecha,
          estado: act.estado || (act.hora_fin ? 'completado' : 'pendiente')
        }))

        // Ordenar por fecha descendente
        const actividadesOrdenadas = actividadesData.sort((a, b) => b.fechaObj - a.fechaObj)
        setActividades(actividadesOrdenadas)

        // Calcular estadísticas
        const completadas = actividadesOrdenadas.filter(a => a.estado === 'completado').length
        const pendientes = actividadesOrdenadas.filter(a => a.estado === 'pendiente').length

        // Calcular horas totales (solo actividades completadas con horas)
        let horasTotales = 0
        actividadesOrdenadas.forEach(act => {
          if (act.hora_inicio && act.hora_fin && act.estado === 'completado') {
            const inicio = act.hora_inicio.split(':')
            const fin = act.hora_fin.split(':')
            const horas = parseInt(fin[0]) - parseInt(inicio[0])
            const minutos = (parseInt(fin[1]) - parseInt(inicio[1])) / 60
            horasTotales += horas + minutos
          }
        })

        setEstadisticas({
          total: actividadesOrdenadas.length,
          completadas,
          pendientes,
          horasTotales: Math.round(horasTotales * 10) / 10,
          promedioHoras: actividadesOrdenadas.length > 0 ? Math.round((horasTotales / actividadesOrdenadas.length) * 10) / 10 : 0
        })
      } else {
        setActividades([])
      }
    } catch (error) {
      console.error('Error cargando actividades:', error)
      setError(error.message || 'Error al cargar el historial')
      setActividades([])
    } finally {
      setLoading(false)
    }
  }

  // Filtrar actividades
  const actividadesFiltradas = actividades.filter(act => {
    const matchFiltro = filtro === 'todas' || act.estado === filtro
    const matchSearch = act.titulo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.mascota?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.cliente?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchFiltro && matchSearch
  })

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
          <p>Cargando historial...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Historial de Actividades</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Todas las actividades que has realizado</p>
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
      {actividades.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #EC5B13' }}>
            <span style={{ fontSize: '28px' }}>📋</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#EC5B13', margin: '4px 0' }}>{estadisticas.total}</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Total actividades</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #4CAF50' }}>
            <span style={{ fontSize: '28px' }}>✅</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50', margin: '4px 0' }}>{estadisticas.completadas}</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Completadas</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #FF9800' }}>
            <span style={{ fontSize: '28px' }}>⏳</span>
            <p style={{ fontSize: '24px', fontWeight: '700', color: '#FF9800', margin: '4px 0' }}>{estadisticas.pendientes}</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Pendientes</p>
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '4px solid #2196F3' }}>
            <span style={{ fontSize: '28px' }}>⏱️</span>
            <p style={{ fontSize: '20px', fontWeight: '700', color: '#2196F3', margin: '4px 0' }}>{estadisticas.horasTotales}h</p>
            <p style={{ fontSize: '11px', color: '#666' }}>Horas trabajadas</p>
          </div>
        </div>
      )}

      {/* Filtros y búsqueda */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {[
            { id: 'todas', label: 'Todas', icon: '📋', count: estadisticas.total },
            { id: 'completado', label: 'Completadas', icon: '✅', count: estadisticas.completadas },
            { id: 'pendiente', label: 'Pendientes', icon: '⏳', count: estadisticas.pendientes }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              style={{
                padding: '8px 20px',
                borderRadius: '40px',
                background: filtro === f.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5',
                border: 'none',
                color: filtro === f.id ? 'white' : '#666',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: filtro === f.id ? '600' : '400'
              }}
            >
              <span>{f.icon}</span> {f.label}
              <span style={{ background: filtro === f.id ? 'rgba(255,255,255,0.2)' : '#E0E0E0', padding: '2px 8px', borderRadius: '20px', fontSize: '11px' }}>{f.count}</span>
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: '200px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar actividad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '30px', border: '1px solid #E0E0E0', fontSize: '13px' }}
          />
        </div>
      </div>

      {actividades.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>📋</span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No hay actividades registradas</p>
          <p style={{ fontSize: '13px', color: '#999', marginBottom: '20px' }}>Comienza registrando tu primera actividad</p>
          <Link to="/cuidador/registrar-actividad" style={{ display: 'inline-block', padding: '10px 24px', borderRadius: '30px', background: '#EC5B13', color: 'white', textDecoration: 'none' }}>+ Registrar actividad</Link>
        </div>
      ) : actividadesFiltradas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '48px' }}>🔍</span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No se encontraron actividades</p>
          <p style={{ fontSize: '13px', color: '#999' }}>Prueba con otros filtros o busca otro término</p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '12px', textAlign: 'right' }}>
            <span style={{ fontSize: '12px', color: '#999' }}>
              Mostrando {actividadesFiltradas.length} de {actividades.length} actividades
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {actividadesFiltradas.map(act => (
              <div
                key={act.id}
                style={{
                  background: 'white',
                  borderRadius: '20px',
                  padding: '20px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  borderLeft: `4px solid ${act.estado === 'completado' ? '#4CAF50' : '#FF9800'}`,
                  transition: 'transform 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
                onClick={() => navigate(`/cuidador/detalle-reporte/${act.id}`)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>{act.titulo}</h3>
                      {act.mascota && (
                        <span style={{ fontSize: '12px', background: '#FEF3E8', padding: '2px 8px', borderRadius: '12px', color: '#EC5B13' }}>
                          🐕 {act.mascota}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '13px', color: '#666', marginTop: '4px', lineHeight: '1.5' }}>
                      {act.descripcion}
                    </p>
                    {act.cliente && (
                      <p style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                        👤 Cliente: {act.cliente}
                      </p>
                    )}
                  </div>
                  <span style={{
                    background: act.estado === 'completado' ? '#E8F5E9' : '#FFF3E0',
                    color: act.estado === 'completado' ? '#4CAF50' : '#FF9800',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {act.estado === 'completado' ? '✅ Completado' : '⏳ Pendiente'}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '16px' }}>
                  <div>
                    <span style={{ fontSize: '12px', color: '#999' }}>📅 Fecha</span>
                    <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{act.fecha}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '12px', color: '#999' }}>⏰ Horario</span>
                    <p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{act.hora_inicio || act.horaInicio} - {act.hora_fin || act.horaFin}</p>
                  </div>
                  {act.precio && (
                    <div>
                      <span style={{ fontSize: '12px', color: '#999' }}>💰 Precio</span>
                      <p style={{ fontWeight: '500', color: '#EC5B13', margin: '4px 0 0 0' }}>{formatCOP(act.precio)}</p>
                    </div>
                  )}
                </div>

                {act.fotos && act.fotos.length > 0 && (
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: '#999' }}>📸 {act.fotos.length} foto(s)</span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {act.fotos.slice(0, 3).map((foto, idx) => (
                          <img
                            key={idx}
                            src={foto}
                            alt="Preview"
                            style={{ width: '30px', height: '30px', borderRadius: '6px', objectFit: 'cover' }}
                          />
                        ))}
                        {act.fotos.length > 3 && (
                          <span style={{ fontSize: '11px', color: '#999' }}>+{act.fotos.length - 3}</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {act.notas && (
                  <div style={{ marginTop: '12px', padding: '12px', background: '#F9F9F9', borderRadius: '12px' }}>
                    <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>
                      <strong>📝 Notas:</strong> {act.notas}
                    </p>
                  </div>
                )}

                <div style={{ paddingTop: '12px', borderTop: '1px solid #F0F0F0', marginTop: '8px' }}>
                  <span style={{ color: '#EC5B13', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                    Ver detalles completos →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

export default HistorialActividades