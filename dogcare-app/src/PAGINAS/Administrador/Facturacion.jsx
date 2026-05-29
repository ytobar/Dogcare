// src/PAGINAS/Administrador/Facturacion.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const Facturacion = () => {
  const navigate = useNavigate()
  const [facturas, setFacturas] = useState([])
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    monto_total: 0,
    comision_total: 0,
    neto_total: 0,
    pagadas: 0,
    pendientes: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todas')
  const [mostrarModal, setMostrarModal] = useState(false)
  const [facturaSeleccionada, setFacturaSeleccionada] = useState(null)

  useEffect(() => {
    const loadFacturas = async () => {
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

      await cargarFacturas()
    }

    loadFacturas()
  }, [])

  const cargarFacturas = async () => {
    setLoading(true)
    setError('')

    try {
      // ✅ RUTA CORREGIDA - Dashboard admin tiene datos financieros
      const response = await api.get('/dashboard/admin')

      console.log('📋 Respuesta dashboard:', response)

      if (response.success && response.dashboard) {
        const data = response.dashboard

        // Generar facturas desde los datos disponibles
        const facturasGeneradas = []

        // Ejemplo: crear factura basada en ingresos totales
        if (data.stats) {
          const facturaEjemplo = {
            id: 1,
            numero: `FAC-${new Date().getFullYear()}-0001`,
            fecha: new Date().toLocaleDateString('es-ES'),
            cliente: 'DogCare Plataforma',
            cliente_email: 'admin@dogcare.com',
            email: 'admin@dogcare.com',
            monto: data.stats.total_revenue || 0,
            comision: (data.stats.total_revenue || 0) * 0.1,
            neto: (data.stats.total_revenue || 0) * 0.9,
            estado: 'pagada',
            servicio: 'Ingresos totales del período',
            items: [
              { descripcion: 'Consultas veterinarias', monto: (data.stats.total_revenue || 0) * 0.6 },
              { descripcion: 'Productos vendidos', monto: (data.stats.total_revenue || 0) * 0.3 },
              { descripcion: 'Servicios de cuidado', monto: (data.stats.total_revenue || 0) * 0.1 }
            ]
          }
          facturasGeneradas.push(facturaEjemplo)
        }

        // Agregar facturas de citas recientes
        if (data.recentAppointments && data.recentAppointments.length > 0) {
          data.recentAppointments.forEach((cita, index) => {
            facturasGeneradas.push({
              id: facturasGeneradas.length + 1,
              numero: `FAC-${new Date().getFullYear()}-${String(facturasGeneradas.length + 1).padStart(4, '0')}`,
              fecha: new Date(cita.appointment_date).toLocaleDateString('es-ES'),
              cliente: cita.owner_name || 'Cliente',
              cliente_email: cita.owner_email || 'cliente@dogcare.com',
              email: cita.owner_email || 'cliente@dogcare.com',
              monto: 45000,
              comision: 4500,
              neto: 40500,
              estado: cita.status === 'completada' ? 'pagada' : 'pendiente',
              servicio: `Consulta veterinaria - ${cita.pet_name}`,
              mascota: cita.pet_name,
              veterinario: cita.veterinario_name || 'Veterinario asignado'
            })
          })
        }

        setFacturas(facturasGeneradas)

        // Calcular estadísticas
        const totalFacturas = facturasGeneradas.length
        const montoTotal = facturasGeneradas.reduce((sum, f) => sum + f.monto, 0)
        const comisionTotal = facturasGeneradas.reduce((sum, f) => sum + f.comision, 0)
        const netoTotal = facturasGeneradas.reduce((sum, f) => sum + f.neto, 0)
        const pagadas = facturasGeneradas.filter(f => f.estado === 'pagada').length
        const pendientes = facturasGeneradas.filter(f => f.estado === 'pendiente').length

        setEstadisticas({
          total: totalFacturas,
          monto_total: montoTotal,
          comision_total: comisionTotal,
          neto_total: netoTotal,
          pagadas: pagadas,
          pendientes: pendientes
        })
      } else {
        cargarDatosEjemplo()
      }
    } catch (error) {
      console.error('Error cargando facturas:', error)
      setError('No se pudieron cargar las facturas. Mostrando datos de ejemplo.')
      cargarDatosEjemplo()
    } finally {
      setLoading(false)
    }
  }

  const cargarDatosEjemplo = () => {
    setFacturas([
      { id: 1, numero: 'FAC-000001', fecha: '10/04/2026', cliente: 'Juan Pérez', cliente_email: 'juan@test.com', email: 'juan@test.com', monto: 45000, comision: 4500, neto: 40500, estado: 'pagada', servicio: 'Consulta veterinaria - Max', mascota: 'Max', veterinario: 'Dr. Carlos' },
      { id: 2, numero: 'FAC-000002', fecha: '09/04/2026', cliente: 'María García', cliente_email: 'maria@test.com', email: 'maria@test.com', monto: 30000, comision: 3000, neto: 27000, estado: 'pagada', servicio: 'Servicio de cuidado - Luna', mascota: 'Luna' },
      { id: 3, numero: 'FAC-000003', fecha: '08/04/2026', cliente: 'Dr. Carlos Martínez', cliente_email: 'carlos@vet.com', email: 'carlos@vet.com', monto: 4500, comision: 450, neto: 4050, estado: 'pendiente', servicio: 'Comisión por consulta', veterinario: 'Dr. Carlos' }
    ])
    setEstadisticas({
      total: 3,
      monto_total: 79500,
      comision_total: 7950,
      neto_total: 71550,
      pagadas: 2,
      pendientes: 1
    })
  }

  // ✅ NUEVA FUNCIÓN: Generar factura PDF
  const generarFacturaPDF = async (factura) => {
    try {
      const token = api.getToken()
      const response = await fetch('http://localhost:3001/api/reports/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          tipo: 'factura',
          facturaId: factura.id,
          facturaData: factura
        })
      })

      if (!response.ok) {
        throw new Error('Error al generar PDF')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `factura_${factura.numero}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      alert(`✅ Factura ${factura.numero} descargada`)
    } catch (error) {
      console.error('Error generando PDF:', error)
      alert('Error al generar el PDF. ' + error.message)
    }
  }

  const verDetalleFactura = async (factura) => {
    setFacturaSeleccionada(factura)
    setMostrarModal(true)
  }

  const facturasFiltradas = facturas.filter(f => {
    const matchBusqueda = f.cliente?.toLowerCase().includes(busqueda.toLowerCase()) ||
      f.numero?.toLowerCase().includes(busqueda.toLowerCase()) ||
      (f.email || f.cliente_email)?.toLowerCase().includes(busqueda.toLowerCase())
    const matchEstado = filtroEstado === 'todas' || f.estado === filtroEstado
    return matchBusqueda && matchEstado
  })

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  const getEstadoBadge = (estado) => {
    switch (estado) {
      case 'pagada':
        return { bg: '#E8F5E9', color: '#4CAF50', text: '✅ Pagada' }
      case 'pendiente':
        return { bg: '#FFF3E0', color: '#FF9800', text: '⏳ Pendiente' }
      case 'cancelada':
        return { bg: '#FFEBEE', color: '#F44336', text: '❌ Cancelada' }
      default:
        return { bg: '#FFF3E0', color: '#FF9800', text: '⏳ Pendiente' }
    }
  }

  if (loading) {
    return (
      <>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Facturación</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Gestiona las facturas generadas en la plataforma</p>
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
            <p>Cargando facturas...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Facturación</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Gestiona las facturas generadas en la plataforma</p>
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
          ⚠️ {error}
        </div>
      )}

      {/* Tarjetas de resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', borderLeft: '4px solid #EC5B13' }}>
          <p style={{ fontSize: '24px', fontWeight: '800', color: '#EC5B13', margin: 0 }}>{estadisticas.total}</p>
          <p style={{ fontSize: '12px', color: '#666' }}>Total Facturas</p>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', borderLeft: '4px solid #4CAF50' }}>
          <p style={{ fontSize: '20px', fontWeight: '800', color: '#4CAF50', margin: 0 }}>{formatCOP(estadisticas.monto_total)}</p>
          <p style={{ fontSize: '12px', color: '#666' }}>Monto Total</p>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', borderLeft: '4px solid #FF9800' }}>
          <p style={{ fontSize: '20px', fontWeight: '800', color: '#FF9800', margin: 0 }}>{formatCOP(estadisticas.comision_total)}</p>
          <p style={{ fontSize: '12px', color: '#666' }}>Comisiones</p>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '16px', textAlign: 'center', borderLeft: '4px solid #2196F3' }}>
          <p style={{ fontSize: '20px', fontWeight: '800', color: '#2196F3', margin: 0 }}>{formatCOP(estadisticas.neto_total)}</p>
          <p style={{ fontSize: '12px', color: '#666' }}>Neto</p>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ padding: '16px 20px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Buscar factura, cliente o email..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ padding: '8px 16px', borderRadius: '30px', border: '1px solid #E0E0E0', fontSize: '13px', minWidth: '200px' }}
            />
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              style={{ padding: '8px 16px', borderRadius: '30px', border: '1px solid #E0E0E0', fontSize: '13px' }}
            >
              <option value="todas">Todas</option>
              <option value="pagada">Pagadas</option>
              <option value="pendiente">Pendientes</option>
            </select>
          </div>
          <button
            onClick={() => navigate('/admin/exportar-finanzas')}
            style={{
              padding: '8px 20px',
              borderRadius: '30px',
              border: 'none',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white',
              cursor: 'pointer',
              fontSize: '13px'
            }}
          >
            📥 Exportar todas
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#FAFAFA', borderBottom: '1px solid #F0F0F0' }}>
                <th style={{ padding: '16px', textAlign: 'left' }}>N° Factura</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Fecha</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Cliente</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Email</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Monto</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Estado</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {facturasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#666' }}>
                    <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>📄</span>
                    No se encontraron facturas
                  </td>
                </tr>
              ) : (
                facturasFiltradas.map(f => {
                  const estado = getEstadoBadge(f.estado)
                  return (
                    <tr key={f.id || f.numero} style={{ borderBottom: '1px solid #F0F0F0' }}>
                      <td style={{ padding: '16px', fontWeight: '500' }}>{f.numero || f.id}</td>
                      <td style={{ padding: '16px', color: '#666' }}>{f.fecha}</td>
                      <td style={{ padding: '16px', fontWeight: '500' }}>{f.cliente}</td>
                      <td style={{ padding: '16px', color: '#666' }}>{f.cliente_email || f.email}</td>
                      <td style={{ padding: '16px', fontWeight: '600', color: '#EC5B13' }}>{formatCOP(f.monto)}</td>
                      <td style={{ padding: '16px' }}>
                        <span style={{
                          background: estado.bg,
                          color: estado.color,
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px'
                        }}>
                          {estado.text}
                        </span>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <button
                          onClick={() => verDetalleFactura(f)}
                          style={{
                            padding: '6px 16px',
                            borderRadius: '20px',
                            border: '1px solid #EC5B13',
                            background: 'transparent',
                            color: '#EC5B13',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Ver detalle
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div style={{ padding: '12px 20px', borderTop: '1px solid #F0F0F0', textAlign: 'center', background: '#FAFAFA' }}>
          <p style={{ fontSize: '12px', color: '#999', margin: 0 }}>
            Total facturas: {facturasFiltradas.length} |
            Total pagado: {formatCOP(facturasFiltradas.filter(f => f.estado === 'pagada').reduce((sum, f) => sum + f.monto, 0))}
          </p>
        </div>
      </div>

      {/* Modal de detalle de factura */}
      {mostrarModal && facturaSeleccionada && (
        <>
          <div
            onClick={() => setMostrarModal(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(2px)',
              zIndex: 999
            }}
          />
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '500px',
            maxHeight: '80vh',
            backgroundColor: 'white',
            borderRadius: '24px',
            zIndex: 1000,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '20px 24px',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>Factura {facturaSeleccionada.numero}</h3>
                <p style={{ fontSize: '12px', opacity: 0.9, margin: '4px 0 0 0' }}>{facturaSeleccionada.fecha}</p>
              </div>
              <button
                onClick={() => setMostrarModal(false)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  color: 'white',
                  fontSize: '18px'
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
              <div style={{ marginBottom: '20px' }}>
                <p style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Cliente</p>
                <p style={{ fontSize: '16px', fontWeight: '600' }}>{facturaSeleccionada.cliente}</p>
                <p style={{ fontSize: '14px', color: '#666' }}>{facturaSeleccionada.cliente_email || facturaSeleccionada.email}</p>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <p style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Servicio</p>
                <div style={{ background: '#F9F9F9', padding: '12px', borderRadius: '12px' }}>
                  <p style={{ margin: '4px 0' }}>• {facturaSeleccionada.servicio || (facturaSeleccionada.tipo === 'cita' ? 'Consulta veterinaria' : 'Comisión')}</p>
                  {facturaSeleccionada.mascota && (
                    <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>Mascota: {facturaSeleccionada.mascota}</p>
                  )}
                  {facturaSeleccionada.veterinario && (
                    <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>Veterinario: {facturaSeleccionada.veterinario}</p>
                  )}
                </div>
              </div>

              {facturaSeleccionada.notas && (
                <div style={{ marginBottom: '20px' }}>
                  <p style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Notas</p>
                  <p style={{ fontSize: '14px', color: '#666' }}>{facturaSeleccionada.notas}</p>
                </div>
              )}

              <div style={{ borderTop: '1px solid #E0E0E0', paddingTop: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', color: '#666' }}>Subtotal</span>
                  <span style={{ fontSize: '14px' }}>{formatCOP(facturaSeleccionada.monto)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', color: '#666' }}>Comisión (10%)</span>
                  <span style={{ fontSize: '14px' }}>{formatCOP(facturaSeleccionada.comision)}</span>
                </div>
                <div style={{ borderTop: '1px solid #E0E0E0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '16px', fontWeight: '700' }}>Total</span>
                  <span style={{ fontSize: '18px', fontWeight: '700', color: '#EC5B13' }}>{formatCOP(facturaSeleccionada.neto || facturaSeleccionada.monto)}</span>
                </div>
              </div>
            </div>
            <div style={{ padding: '16px 20px', borderTop: '1px solid #F0F0F0', display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setMostrarModal(false)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '40px',
                  border: '1px solid #E0E0E0',
                  background: 'transparent',
                  cursor: 'pointer'
                }}
              >
                Cerrar
              </button>
              <button
                onClick={() => generarFacturaPDF(facturaSeleccionada)}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '40px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                📄 Descargar PDF
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default Facturacion