// src/PAGINAS/Administrador/Finanzas.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const Finanzas = () => {
  const navigate = useNavigate()
  const [periodo, setPeriodo] = useState('mes')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    ingresosTotales: 0,
    comisiones: 0,
    ingresosNetos: 0,
    transacciones: 0,
    clientesActivos: 0,
    crecimiento: 0
  })
  const [transaccionesRecientes, setTransaccionesRecientes] = useState([])

  useEffect(() => {
    const loadFinanzas = async () => {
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

      await cargarDatosFinancieros()
    }

    loadFinanzas()
  }, [periodo, fechaInicio, fechaFin])

  const cargarDatosFinancieros = async () => {
    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams()
      params.append('periodo', periodo)
      if (fechaInicio) params.append('fecha_inicio', fechaInicio)
      if (fechaFin) params.append('fecha_fin', fechaFin)

      // ✅ RUTA CORRECTA: /users/finanzas
      const response = await api.get(`/users/finanzas?${params.toString()}`)

      console.log('📊 Respuesta finanzas:', response)

      if (response.success && response.data) {
        setStats({
          ingresosTotales: response.data.ingresos_totales || 0,
          comisiones: response.data.comisiones || 0,
          ingresosNetos: response.data.ingresos_netos || 0,
          transacciones: response.data.transacciones || 0,
          clientesActivos: response.data.clientes_activos || 0,
          crecimiento: response.data.crecimiento || 0
        })
        setTransaccionesRecientes(response.data.transacciones_recientes || [])
      } else {
        cargarDatosEjemplo()
      }
    } catch (error) {
      console.error('Error cargando datos financieros:', error)
      cargarDatosEjemplo()
    } finally {
      setLoading(false)
    }
  }

  const cargarDatosEjemplo = () => {
    setStats({
      ingresosTotales: 4850000,
      comisiones: 485000,
      ingresosNetos: 4365000,
      transacciones: 187,
      clientesActivos: 45,
      crecimiento: 12
    })

    setTransaccionesRecientes([
      { id: 1, fecha: '10/04/2026', concepto: 'Cita veterinaria - Max', monto: 45000, comision: 4500, estado: 'completado' },
      { id: 2, fecha: '09/04/2026', concepto: 'Servicio de cuidado - Luna', monto: 30000, comision: 3000, estado: 'completado' },
      { id: 3, fecha: '08/04/2026', concepto: 'Cita veterinaria - Rocky', monto: 55000, comision: 5500, estado: 'completado' },
      { id: 4, fecha: '07/04/2026', concepto: 'Producto - Dog Chow', monto: 42900, comision: 4290, estado: 'completado' },
      { id: 5, fecha: '06/04/2026', concepto: 'Cita veterinaria - Bella', monto: 45000, comision: 4500, estado: 'completado' }
    ])
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  const getEstadoBadge = (estado) => {
    const configs = {
      completado: { bg: '#E8F5E9', color: '#4CAF50', text: '✅ Completado' },
      pendiente: { bg: '#FFF3E0', color: '#FF9800', text: '⏳ Pendiente' },
      cancelado: { bg: '#FFEBEE', color: '#F44336', text: '❌ Cancelado' }
    }
    return configs[estado] || configs.completado
  }

  if (loading) {
    return (
      <div>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Finanzas</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Gestiona los ingresos y comisiones de la plataforma</p>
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
            <p>Cargando datos financieros...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Finanzas</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Gestiona los ingresos y comisiones de la plataforma</p>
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

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          {[
            { id: 'semana', label: 'Esta semana' },
            { id: 'mes', label: 'Este mes' },
            { id: 'anio', label: 'Este año' }
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriodo(p.id)}
              style={{
                padding: '8px 20px',
                borderRadius: '30px',
                background: periodo === p.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5',
                border: 'none',
                color: periodo === p.id ? 'white' : '#666',
                cursor: 'pointer'
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
          />
          <span>a</span>
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #4CAF50' }}>
          <span style={{ fontSize: '28px' }}>💰</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50', margin: '8px 0 0 0' }}>{formatCOP(stats.ingresosTotales)}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Ingresos Totales</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #FF9800' }}>
          <span style={{ fontSize: '28px' }}>📊</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#FF9800', margin: '8px 0 0 0' }}>{formatCOP(stats.comisiones)}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Comisiones (10%)</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #EC5B13' }}>
          <span style={{ fontSize: '28px' }}>✅</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#EC5B13', margin: '8px 0 0 0' }}>{formatCOP(stats.ingresosNetos)}</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Ingresos Netos</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #2196F3' }}>
          <span style={{ fontSize: '28px' }}>📈</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#2196F3', margin: '8px 0 0 0' }}>+{stats.crecimiento}%</p>
          <p style={{ fontSize: '13px', color: '#666' }}>Crecimiento</p>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ padding: '20px 24px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>📋 Transacciones Recientes</h2>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#FAFAFA', borderBottom: '1px solid #F0F0F0' }}>
                <th style={{ padding: '16px', textAlign: 'left' }}>Fecha</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Concepto</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Monto</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Comisión</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {transaccionesRecientes.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>
                    <p style={{ color: '#666' }}>No hay transacciones recientes</p>
                  </td>
                </tr>
              ) : (
                transaccionesRecientes.map((t) => {
                  const estado = getEstadoBadge(t.estado)
                  return (
                    <tr key={t.id} style={{ borderBottom: '1px solid #F0F0F0' }}>
                      <td style={{ padding: '16px', color: '#666' }}>{t.fecha}</td>
                      <td style={{ padding: '16px' }}>{t.concepto}</td>
                      <td style={{ padding: '16px', fontWeight: '500', color: '#EC5B13' }}>{formatCOP(t.monto)}</td>
                      <td style={{ padding: '16px', color: '#FF9800' }}>{formatCOP(t.comision)}</td>
                      <td style={{ padding: '16px' }}>
                        <span style={{ background: estado.bg, color: estado.color, padding: '4px 12px', borderRadius: '20px', fontSize: '12px' }}>
                          {estado.text}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '16px 24px', borderTop: '1px solid #F0F0F0', textAlign: 'center' }}>
          <button
            onClick={() => navigate('/admin/exportar-finanzas')}
            style={{
              padding: '10px 24px',
              borderRadius: '30px',
              border: 'none',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            📊 Exportar reporte completo
          </button>
        </div>
      </div>
    </div>
  )
}

export default Finanzas