// src/PAGINAS/Cuidador/DashboardCuidador.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../../utils/api'

const DashboardCuidador = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    servicios: 0,
    serviciosActivos: 0,
    contrataciones: 0,
    contratacionesPendientes: 0,
    contratacionesCompletadas: 0,
    ingresos: 0,
    ingresosMes: 0,
    calificacion: 0,
    totalResenas: 0
  })
  const [actividadesRecientes, setActividadesRecientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [periodo, setPeriodo] = useState('mes')
  const [tendenciaIngresos, setTendenciaIngresos] = useState([])

  useEffect(() => {
    const loadDashboard = async () => {
      const userData = api.getCurrentUser()
      const userRole = api.getCurrentRole()

      console.log('👤 Usuario:', userData)
      console.log('🎭 Rol:', userRole)

      if (!userData) {
        navigate('/login')
        return
      }

      if (userRole !== 'cuidador') {
        console.log('Rol incorrecto, redirigiendo...')
        navigate('/')
        return
      }

      setUser(userData)
      await cargarDatos()
    }

    loadDashboard()
  }, [periodo])

  const cargarDatos = async () => {
    setLoading(true)
    setError('')

    try {
      console.log('🔄 Cargando dashboard del cuidador...')

      // Cargar servicios
      const serviciosRes = await api.get('/cuidador/servicios')

      // Cargar contrataciones
      const contratacionesRes = await api.get('/cuidador/contrataciones')

      // Cargar reseñas
      const resenasRes = await api.get('/cuidador/resenas')

      // Procesar servicios
      const servicios = serviciosRes.success ? serviciosRes.servicios : []
      const serviciosActivos = servicios.filter(s => s.estado === 'activo').length
      const serviciosInactivos = servicios.filter(s => s.estado === 'inactivo').length

      // Procesar contrataciones
      const contrataciones = contratacionesRes.success ? contratacionesRes.contrataciones : []
      const contratacionesPendientes = contrataciones.filter(c => c.estado === 'pendiente').length
      const contratacionesConfirmadas = contrataciones.filter(c => c.estado === 'confirmada').length
      const contratacionesCompletadas = contrataciones.filter(c => c.estado === 'completada').length
      const contratacionesCanceladas = contrataciones.filter(c => c.estado === 'cancelada').length

      // Calcular ingresos totales (asumiendo precio por servicio)
      const ingresosTotales = contrataciones
        .filter(c => c.estado === 'completada')
        .reduce((sum, c) => sum + (c.precio || 0), 0)

      // Ingresos del mes actual
      const mesActual = new Date().getMonth()
      const anioActual = new Date().getFullYear()
      const ingresosMes = contrataciones
        .filter(c => {
          const fecha = new Date(c.fecha.split('/').reverse().join('-'))
          return c.estado === 'completada' &&
            fecha.getMonth() === mesActual &&
            fecha.getFullYear() === anioActual
        })
        .reduce((sum, c) => sum + (c.precio || 0), 0)

      // Calcular tendencia de ingresos (últimos 6 meses)
      const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
      const tendencia = []
      for (let i = 5; i >= 0; i--) {
        const fecha = new Date()
        fecha.setMonth(fecha.getMonth() - i)
        const mes = fecha.getMonth()
        const anio = fecha.getFullYear()

        const monto = contrataciones
          .filter(c => {
            const fechaC = new Date(c.fecha.split('/').reverse().join('-'))
            return c.estado === 'completada' &&
              fechaC.getMonth() === mes &&
              fechaC.getFullYear() === anio
          })
          .reduce((sum, c) => sum + (c.precio || 0), 0)

        tendencia.push({
          mes: meses[mes],
          monto: monto
        })
      }
      setTendenciaIngresos(tendencia)

      // Procesar reseñas
      const resenas = resenasRes.success ? resenasRes.resenas || [] : []
      const calificacionPromedio = resenas.length > 0
        ? (resenas.reduce((sum, r) => sum + (r.calificacion || 0), 0) / resenas.length).toFixed(1)
        : 0

      // Actividades recientes (combinar contrataciones recientes)
      const actividades = contrataciones
        .sort((a, b) => new Date(b.fecha.split('/').reverse().join('-')) - new Date(a.fecha.split('/').reverse().join('-')))
        .slice(0, 5)
        .map(c => ({
          id: c.id,
          titulo: `Servicio con ${c.cliente || 'cliente'}`,
          fecha: c.fecha,
          estado: c.estado === 'completada' ? 'completado' :
            c.estado === 'cancelada' ? 'cancelado' : 'pendiente',
          mascota: c.mascota
        }))

      setStats({
        servicios: servicios.length,
        serviciosActivos: serviciosActivos,
        serviciosInactivos: serviciosInactivos,
        contrataciones: contrataciones.length,
        contratacionesPendientes: contratacionesPendientes,
        contratacionesConfirmadas: contratacionesConfirmadas,
        contratacionesCompletadas: contratacionesCompletadas,
        contratacionesCanceladas: contratacionesCanceladas,
        ingresos: ingresosTotales,
        ingresosMes: ingresosMes,
        calificacion: calificacionPromedio,
        totalResenas: resenas.length
      })

      setActividadesRecientes(actividades)

    } catch (error) {
      console.error('❌ Error cargando dashboard:', error)
      setError(error.message || 'Error al cargar el dashboard')
      cargarDatosEjemplo()
    } finally {
      setLoading(false)
    }
  }

  const cargarDatosEjemplo = () => {
    setStats({
      servicios: 5,
      serviciosActivos: 3,
      serviciosInactivos: 2,
      contrataciones: 8,
      contratacionesPendientes: 2,
      contratacionesConfirmadas: 3,
      contratacionesCompletadas: 3,
      contratacionesCanceladas: 0,
      ingresos: 450000,
      ingresosMes: 180000,
      calificacion: 4.9,
      totalResenas: 12
    })

    setTendenciaIngresos([
      { mes: 'Ene', monto: 50000 },
      { mes: 'Feb', monto: 75000 },
      { mes: 'Mar', monto: 100000 },
      { mes: 'Abr', monto: 120000 },
      { mes: 'May', monto: 150000 },
      { mes: 'Jun', monto: 180000 }
    ])

    setActividadesRecientes([
      { id: 1, titulo: 'Paseo con Luna', fecha: '10/04/2026', estado: 'completado', mascota: 'Luna' },
      { id: 2, titulo: 'Cuidado de Max', fecha: '09/04/2026', estado: 'completado', mascota: 'Max' },
      { id: 3, titulo: 'Visita a domicilio', fecha: '08/04/2026', estado: 'pendiente', mascota: 'Rocky' }
    ])
  }

  const getNombreCuidador = () => {
    if (user) return user.name?.split(' ')[0] || 'Cuidador'
    return 'Cuidador'
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  const maxIngreso = Math.max(...tendenciaIngresos.map(i => i.monto), 1)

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
          <p>Cargando dashboard...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <div style={{ paddingBottom: '40px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Dashboard Cuidador</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>¡Bienvenido, {getNombreCuidador()}! 👋</p>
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

      {/* Selector de período */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', justifyContent: 'flex-end' }}>
        {[
          { id: 'semana', label: 'Esta semana' },
          { id: 'mes', label: 'Este mes' },
          { id: 'anio', label: 'Este año' }
        ].map(p => (
          <button
            key={p.id}
            onClick={() => setPeriodo(p.id)}
            style={{
              padding: '8px 20px',
              borderRadius: '30px',
              background: periodo === p.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5',
              border: 'none',
              color: periodo === p.id ? 'white' : '#666',
              cursor: 'pointer',
              fontSize: '13px'
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Tarjetas principales de estadísticas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #EC5B13' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '32px' }}>📋</span>
            <span style={{ fontSize: '12px', color: '#EC5B13' }}>Total</span>
          </div>
          <p style={{ fontSize: '32px', fontWeight: '700', color: '#EC5B13', margin: 0 }}>{stats.servicios}</p>
          <p style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>Servicios creados</p>
          <div style={{ marginTop: '12px', display: 'flex', gap: '16px' }}>
            <div><span style={{ fontSize: '12px', color: '#4CAF50' }}>✅ {stats.serviciosActivos}</span></div>
            <div><span style={{ fontSize: '12px', color: '#FF9800' }}>⏸️ {stats.serviciosInactivos}</span></div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #2196F3' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '32px' }}>📦</span>
            <span style={{ fontSize: '12px', color: '#2196F3' }}>Total</span>
          </div>
          <p style={{ fontSize: '32px', fontWeight: '700', color: '#2196F3', margin: 0 }}>{stats.contrataciones}</p>
          <p style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>Contrataciones</p>
          <div style={{ marginTop: '12px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', background: '#FFF3E0', padding: '2px 8px', borderRadius: '12px' }}>⏳ {stats.contratacionesPendientes}</span>
            <span style={{ fontSize: '11px', background: '#E8F5E9', padding: '2px 8px', borderRadius: '12px' }}>✅ {stats.contratacionesConfirmadas}</span>
            <span style={{ fontSize: '11px', background: '#E3F2FD', padding: '2px 8px', borderRadius: '12px' }}>📋 {stats.contratacionesCompletadas}</span>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #FF9800' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '32px' }}>💰</span>
            <span style={{ fontSize: '12px', color: '#FF9800' }}>Total</span>
          </div>
          <p style={{ fontSize: '28px', fontWeight: '700', color: '#FF9800', margin: 0 }}>{formatCOP(stats.ingresos)}</p>
          <p style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>Ingresos totales</p>
          <div style={{ marginTop: '8px' }}>
            <span style={{ fontSize: '12px', color: '#4CAF50' }}>📅 Este mes: {formatCOP(stats.ingresosMes)}</span>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #4CAF50' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '32px' }}>⭐</span>
            <span style={{ fontSize: '12px', color: '#4CAF50' }}>Promedio</span>
          </div>
          <p style={{ fontSize: '32px', fontWeight: '700', color: '#4CAF50', margin: 0 }}>{stats.calificacion}</p>
          <p style={{ fontSize: '13px', color: '#666', marginTop: '4px' }}>Calificación promedio</p>
          <div style={{ marginTop: '8px' }}>
            <span style={{ fontSize: '12px', color: '#666' }}>📝 {stats.totalResenas} reseñas</span>
          </div>
        </div>
      </div>

      {/* Gráfico de evolución de ingresos */}
      <div style={{ background: 'white', borderRadius: '24px', padding: '24px', marginBottom: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>📈 Evolución de ingresos (últimos 6 meses)</h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: '200px' }}>
          {tendenciaIngresos.map((item, idx) => {
            const altura = (item.monto / maxIngreso) * 150
            return (
              <div key={idx} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{
                    height: `${Math.max(altura, 4)}px`,
                    background: 'linear-gradient(180deg, #EC5B13, #FF8A42)',
                    borderRadius: '8px 8px 4px 4px',
                    transition: 'height 0.3s',
                    minHeight: '4px'
                  }} />
                  {item.monto > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-20px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: '10px',
                      color: '#EC5B13',
                      fontWeight: 'bold',
                      whiteSpace: 'nowrap'
                    }}>
                      {formatCOP(item.monto)}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '12px', marginTop: '8px', color: '#666' }}>{item.mes}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Sección de dos columnas */}
      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
        {/* Actividades recientes */}
        <div style={{ flex: 2, minWidth: '300px', background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>🕒 Actividades Recientes</h2>
            <Link to="/cuidador/historial-actividades" style={{ color: '#EC5B13', fontSize: '13px', textDecoration: 'none' }}>Ver todas →</Link>
          </div>
          {actividadesRecientes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <span style={{ fontSize: '48px' }}>📋</span>
              <p style={{ fontSize: '14px', color: '#666', marginTop: '12px' }}>No hay actividades recientes</p>
              <Link to="/cuidador/registrar-actividad" style={{ display: 'inline-block', marginTop: '12px', color: '#EC5B13', textDecoration: 'none' }}>Registrar actividad →</Link>
            </div>
          ) : (
            actividadesRecientes.map((act, idx) => (
              <div key={act.id || idx} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 0', borderBottom: '1px solid #F0F0F0' }}>
                <div style={{ width: '45px', height: '45px', background: '#FEF3E8', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '24px' }}>📝</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: '600', margin: 0 }}>{act.titulo}</p>
                  <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>
                    {act.fecha} • {act.estado === 'completado' ? '✅ Completado' : act.estado === 'cancelado' ? '❌ Cancelado' : '⏳ Pendiente'}
                    {act.mascota && <span> • 🐕 {act.mascota}</span>}
                  </p>
                </div>
                <Link to={`/cuidador/detalle-reporte/${act.id}`} style={{ fontSize: '12px', color: '#EC5B13', textDecoration: 'none' }}>Ver detalle →</Link>
              </div>
            ))
          )}
        </div>

        {/* Acciones rápidas */}
        <div style={{ flex: 1, minWidth: '250px', background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>⚡ Acciones rápidas</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button onClick={() => navigate('/cuidador/mis-servicios')} style={{ padding: '12px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>📋</span> Gestionar mis servicios
            </button>
            <button onClick={() => navigate('/cuidador/calendario-disponibilidad')} style={{ padding: '12px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>📅</span> Configurar disponibilidad
            </button>
            <button onClick={() => navigate('/cuidador/registrar-actividad')} style={{ padding: '12px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>📝</span> Registrar actividad
            </button>
            <button onClick={() => navigate('/cuidador/servicios-contratados')} style={{ padding: '12px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>📦</span> Ver contrataciones
            </button>
            <button onClick={() => navigate('/cuidador/resenas')} style={{ padding: '12px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>⭐</span> Ver reseñas
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardCuidador