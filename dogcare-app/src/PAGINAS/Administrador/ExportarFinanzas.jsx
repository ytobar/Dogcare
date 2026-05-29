// src/PAGINAS/Administrador/ExportarFinanzas.jsx
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const ExportarFinanzas = () => {
  const navigate = useNavigate()
  const [formato, setFormato] = useState('excel')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [exportando, setExportando] = useState(false)
  const [error, setError] = useState('')
  const [secciones, setSecciones] = useState({
    ingresos: true,
    comisiones: true,
    transacciones: true,
    desgloseRoles: true
  })

  const handleSectionChange = (seccion) => {
    setSecciones({
      ...secciones,
      [seccion]: !secciones[seccion]
    })
  }

  // ✅ NUEVA FUNCIÓN: Exportar usando el backend real
  const handleExport = async () => {
    setExportando(true)
    setError('')

    try {
      // Validar al menos una sección seleccionada
      if (!secciones.ingresos && !secciones.comisiones && !secciones.transacciones && !secciones.desgloseRoles) {
        setError('Selecciona al menos una sección para exportar')
        setExportando(false)
        return
      }

      // Obtener token para autenticación
      const token = api.getToken()

      // Construir URL con parámetros
      const params = new URLSearchParams()
      params.append('formato', formato)
      if (fechaInicio) params.append('fecha_inicio', fechaInicio)
      if (fechaFin) params.append('fecha_fin', fechaFin)
      params.append('incluir_ingresos', secciones.ingresos)
      params.append('incluir_comisiones', secciones.comisiones)
      params.append('incluir_transacciones', secciones.transacciones)
      params.append('incluir_desglose_roles', secciones.desgloseRoles)

      // ✅ ENDPOINT REAL - Exportar finanzas
      const response = await fetch(`http://localhost:3001/api/exportar-finanzas?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al exportar')
      }

      // Obtener el archivo como blob
      const blob = await response.blob()

      // Crear URL de descarga
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url

      // Nombre del archivo
      const extension = formato === 'excel' ? 'xlsx' : formato
      link.download = `reporte_financiero_${new Date().toISOString().split('T')[0]}.${extension}`

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      alert(`✅ Reporte exportado exitosamente en formato ${formato.toUpperCase()}`)
    } catch (error) {
      console.error('Error exportando:', error)
      setError(error.message || 'Error al exportar el reporte')
    } finally {
      setExportando(false)
    }
  }

  const getContentType = (tipo) => {
    switch (tipo) {
      case 'excel': return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      case 'pdf': return 'application/pdf'
      case 'csv': return 'text/csv'
      default: return 'text/plain'
    }
  }

  const getExtension = (tipo) => {
    switch (tipo) {
      case 'excel': return 'xlsx'
      case 'pdf': return 'pdf'
      case 'csv': return 'csv'
      default: return 'txt'
    }
  }

  return (
    <>
      <button onClick={() => navigate('/admin/finanzas')} style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        background: 'rgba(236,91,19,0.1)',
        border: 'none',
        color: '#EC5B13',
        fontSize: '14px',
        fontWeight: '500',
        cursor: 'pointer',
        marginBottom: '20px',
        padding: '10px 20px',
        borderRadius: '30px'
      }}>
        <span>←</span> Volver a Finanzas
      </button>

      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Exportar Finanzas</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Exporta reportes financieros en diferentes formatos</p>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#FFEBEE',
          color: '#C62828',
          padding: '12px 16px',
          borderRadius: '12px',
          marginBottom: '20px',
          fontSize: '14px',
          maxWidth: '500px',
          margin: '0 auto 20px auto'
        }}>
          ❌ {error}
        </div>
      )}

      <div style={{ maxWidth: '500px', margin: '0 auto', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Formato de exportación</label>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="radio" name="formato" value="excel" checked={formato === 'excel'} onChange={(e) => setFormato(e.target.value)} />
              <span>📊 Excel (.xlsx)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="radio" name="formato" value="pdf" checked={formato === 'pdf'} onChange={(e) => setFormato(e.target.value)} />
              <span>📄 PDF</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input type="radio" name="formato" value="csv" checked={formato === 'csv'} onChange={(e) => setFormato(e.target.value)} />
              <span>📋 CSV</span>
            </label>
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Rango de fechas</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <p style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Desde</p>
              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
              />
            </div>
            <div>
              <p style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>Hasta</p>
              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
              />
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Incluir secciones</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={secciones.ingresos}
                onChange={() => handleSectionChange('ingresos')}
              />
              💰 Ingresos totales
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={secciones.comisiones}
                onChange={() => handleSectionChange('comisiones')}
              />
              📊 Comisiones
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={secciones.transacciones}
                onChange={() => handleSectionChange('transacciones')}
              />
              📋 Transacciones
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={secciones.desgloseRoles}
                onChange={() => handleSectionChange('desgloseRoles')}
              />
              👥 Desglose por rol
            </label>
          </div>
        </div>

        <button
          onClick={handleExport}
          disabled={exportando}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: '40px',
            border: 'none',
            background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
            color: 'white',
            cursor: exportando ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            opacity: exportando ? 0.7 : 1
          }}
        >
          {exportando ? '⏳ Exportando...' : `📥 Exportar como ${formato.toUpperCase()}`}
        </button>

        <div style={{ marginTop: '20px', padding: '12px', background: '#F5F5F5', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>
            💡 <strong>Tip:</strong> Los reportes se descargarán automáticamente en el formato seleccionado
          </p>
        </div>
      </div>
    </>
  )
}

export default ExportarFinanzas