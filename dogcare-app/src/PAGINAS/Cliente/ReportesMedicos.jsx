// src/PAGINAS/Cliente/ReportesMedicos.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const ReportesMedicos = () => {
  const navigate = useNavigate()
  const [mascotas, setMascotas] = useState([])
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null)
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [tipoReporte, setTipoReporte] = useState('completo')
  const [generando, setGenerando] = useState(false)
  const [loading, setLoading] = useState(true)
  const [historialMedico, setHistorialMedico] = useState({})
  const [vacunas, setVacunas] = useState({})
  const [gastosMedicos, setGastosMedicos] = useState({})

  useEffect(() => {
    const loadData = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }

      await loadMascotas()
    }

    loadData()
  }, [])

  const loadMascotas = async () => {
    setLoading(true)
    try {
      const response = await api.get('/pets')

      if (response.success && response.pets) {
        const petsFormatted = response.pets.map(pet => ({
          id: pet.id,
          nombre: pet.name,
          raza: pet.breed || 'No especificada',
          edad: calcularEdad(pet.birth_date),
          foto: pet.photo || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop'
        }))
        setMascotas(petsFormatted)
        await loadHistorialCompleto(petsFormatted)
      }
    } catch (error) {
      console.error('Error cargando mascotas:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadHistorialCompleto = async (mascotasList) => {
    const historialTemp = {}
    const vacunasTemp = {}
    const gastosTemp = {}

    for (const mascota of mascotasList) {
      try {
        const citasResponse = await api.get(`/appointments?pet_id=${mascota.id}`)

        if (citasResponse.success && citasResponse.appointments) {
          const consultas = citasResponse.appointments
            .filter(apt => apt.service_type === 'veterinaria')
            .map(apt => ({
              fecha: new Date(apt.appointment_date).toLocaleDateString('es-ES'),
              tipo: apt.status === 'completada' ? 'Consulta completada' : 'Consulta programada',
              veterinario: apt.veterinario_nombre || 'Veterinario asignado',
              diagnostico: apt.diagnosis || apt.notes || 'Sin diagnóstico registrado',
              tratamiento: apt.treatment || 'Según indicación veterinaria',
              notas: apt.notes || ''
            }))
          historialTemp[mascota.id] = consultas
        } else {
          historialTemp[mascota.id] = []
        }

        vacunasTemp[mascota.id] = [
          { nombre: 'Triple canina', fecha: '15/02/2026', proxima: '15/02/2027', lote: 'ABC123' },
          { nombre: 'Antirrábica', fecha: 'Pendiente', proxima: '15/06/2026', lote: '-' }
        ]

        const gastos = citasResponse.appointments?.length * 45000 || 0
        gastosTemp[mascota.id] = {
          consultas: citasResponse.appointments?.length * 45000 || 0,
          vacunas: 0,
          medicamentos: 0,
          total: citasResponse.appointments?.length * 45000 || 0
        }
      } catch (error) {
        console.error(`Error cargando historial para mascota ${mascota.id}:`, error)
        historialTemp[mascota.id] = []
        vacunasTemp[mascota.id] = []
        gastosTemp[mascota.id] = { consultas: 0, vacunas: 0, medicamentos: 0, total: 0 }
      }
    }

    setHistorialMedico(historialTemp)
    setVacunas(vacunasTemp)
    setGastosMedicos(gastosTemp)
  }

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 'Edad no disponible'
    const nacimiento = new Date(fechaNacimiento)
    const hoy = new Date()
    let edad = hoy.getFullYear() - nacimiento.getFullYear()
    const mes = hoy.getMonth() - nacimiento.getMonth()
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--
    }
    return `${edad} ${edad === 1 ? 'año' : 'años'}`
  }

  // ✅ NUEVA FUNCIÓN: Generar PDF desde el backend
  const generarPDF = async () => {
    if (!mascotaSeleccionada) {
      alert('Por favor selecciona una mascota')
      return
    }

    setGenerando(true)

    try {
      const token = api.getToken()
      const response = await fetch('http://localhost:3001/api/reports/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          petId: mascotaSeleccionada.id,
          fechaInicio: fechaInicio || null,
          fechaFin: fechaFin || null
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error al generar PDF')
      }

      // Crear blob y descargar archivo
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `reporte_medico_${mascotaSeleccionada.nombre}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      alert(`✅ Reporte PDF de ${mascotaSeleccionada.nombre} generado exitosamente`)
    } catch (error) {
      console.error('Error generando PDF:', error)
      alert('Error al generar el PDF: ' + error.message)
    } finally {
      setGenerando(false)
    }
  }

  // ✅ NUEVA FUNCIÓN: Generar Excel desde el backend
  const generarExcel = async () => {
    if (!mascotaSeleccionada) {
      alert('Por favor selecciona una mascota')
      return
    }

    setGenerando(true)

    try {
      const token = api.getToken()
      const response = await fetch('http://localhost:3001/api/reports/excel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          petId: mascotaSeleccionada.id,
          fechaInicio: fechaInicio || null,
          fechaFin: fechaFin || null
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Error al generar Excel')
      }

      // Crear blob y descargar archivo
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `reporte_medico_${mascotaSeleccionada.nombre}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      alert(`✅ Reporte Excel de ${mascotaSeleccionada.nombre} generado exitosamente`)
    } catch (error) {
      console.error('Error generando Excel:', error)
      alert('Error al generar el Excel: ' + error.message)
    } finally {
      setGenerando(false)
    }
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price)
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/cliente/dashboard')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver al Dashboard
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{
            width: '50px', height: '50px', margin: '0 auto 20px',
            border: '3px solid #F3F3F3', borderTop: '3px solid #EC5B13',
            borderRadius: '50%', animation: 'spin 1s linear infinite'
          }} />
          <p style={{ color: '#666' }}>Cargando datos médicos...</p>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/cliente/dashboard')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver al Dashboard
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Reportes Médicos</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Genera reportes del historial médico de tus mascotas</p>
      </div>

      {mascotas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>🐕</span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No tienes mascotas registradas</p>
          <button
            onClick={() => navigate('/cliente/registrar-mascota')}
            style={{
              marginTop: '12px',
              padding: '10px 24px',
              background: '#EC5B13',
              color: 'white',
              border: 'none',
              borderRadius: '30px',
              cursor: 'pointer'
            }}
          >
            Registrar mascota
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
          {/* Panel izquierdo - Selección */}
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>Configurar reporte</h2>

              {/* Seleccionar mascota */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>🐕 Seleccionar mascota *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '12px' }}>
                  {mascotas.map(m => (
                    <div key={m.id} onClick={() => setMascotaSeleccionada(m)} style={{
                      padding: '12px',
                      borderRadius: '16px',
                      border: mascotaSeleccionada?.id === m.id ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                      background: mascotaSeleccionada?.id === m.id ? '#FEF3E8' : 'white',
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}>
                      <img src={m.foto} alt={m.nombre} style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 8px auto' }} />
                      <p style={{ fontSize: '13px', fontWeight: '500', margin: 0 }}>{m.nombre}</p>
                      <p style={{ fontSize: '10px', color: '#666' }}>{m.raza}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rango de fechas */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📅 Rango de fechas</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    style={{ padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '13px' }}
                  />
                  <input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    style={{ padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* Tipo de reporte */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📋 Tipo de reporte</label>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {[
                    { id: 'completo', label: 'Completo', icon: '📋' },
                    { id: 'vacunas', label: 'Solo vacunas', icon: '💉' },
                    { id: 'consultas', label: 'Solo consultas', icon: '🩺' },
                    { id: 'gastos', label: 'Gastos médicos', icon: '💰' }
                  ].map(tipo => (
                    <button key={tipo.id} onClick={() => setTipoReporte(tipo.id)} style={{
                      padding: '8px 16px',
                      borderRadius: '30px',
                      border: tipoReporte === tipo.id ? 'none' : '1px solid #E0E0E0',
                      background: tipoReporte === tipo.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : 'transparent',
                      color: tipoReporte === tipo.id ? 'white' : '#666',
                      cursor: 'pointer',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <span>{tipo.icon}</span> {tipo.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Botones de generación */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={generarPDF}
                  disabled={generando || !mascotaSeleccionada}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '40px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                    color: 'white',
                    cursor: (generando || !mascotaSeleccionada) ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    opacity: (generando || !mascotaSeleccionada) ? 0.7 : 1
                  }}
                >
                  {generando ? '⏳ Generando...' : '📄 Generar PDF'}
                </button>
                <button
                  onClick={generarExcel}
                  disabled={generando || !mascotaSeleccionada}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '40px',
                    border: '1px solid #4CAF50',
                    background: 'transparent',
                    color: '#4CAF50',
                    cursor: (generando || !mascotaSeleccionada) ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    opacity: (generando || !mascotaSeleccionada) ? 0.7 : 1
                  }}
                >
                  {generando ? '⏳ Generando...' : '📊 Generar Excel'}
                </button>
              </div>
            </div>
          </div>

          {/* Panel derecho - Vista previa */}
          <div style={{ flex: 2, minWidth: '300px' }}>
            <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>Vista previa del reporte</h2>

              {!mascotaSeleccionada ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <span style={{ fontSize: '56px' }}>🐕</span>
                  <p style={{ fontSize: '14px', color: '#666', marginTop: '16px' }}>Selecciona una mascota para ver el reporte</p>
                </div>
              ) : (
                <>
                  {/* Información de la mascota */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', padding: '16px', background: '#FEF3E8', borderRadius: '20px' }}>
                    <img
                      src={mascotaSeleccionada.foto}
                      alt={mascotaSeleccionada.nombre}
                      style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #EC5B13' }}
                    />
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>{mascotaSeleccionada.nombre}</h3>
                      <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>{mascotaSeleccionada.raza} • {mascotaSeleccionada.edad}</p>
                    </div>
                  </div>

                  {/* Historial médico */}
                  {(tipoReporte === 'completo' || tipoReporte === 'consultas') && (
                    <div style={{ marginBottom: '24px' }}>
                      <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>🩺 Historial de consultas</h4>
                      {historialMedico[mascotaSeleccionada.id]?.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '30px', background: '#F9F9F9', borderRadius: '16px' }}>
                          <p style={{ fontSize: '13px', color: '#999' }}>No hay consultas registradas</p>
                        </div>
                      ) : (
                        historialMedico[mascotaSeleccionada.id]?.map((item, idx) => (
                          <div key={idx} style={{ marginBottom: '12px', padding: '12px', background: '#F9F9F9', borderRadius: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                              <span style={{ fontSize: '13px', fontWeight: '600', color: '#EC5B13' }}>{item.fecha}</span>
                              <span style={{ fontSize: '12px', background: '#FEF3E8', padding: '2px 8px', borderRadius: '20px' }}>{item.tipo}</span>
                            </div>
                            <p style={{ fontSize: '13px', color: '#666', marginBottom: '4px' }}><strong>Diagnóstico:</strong> {item.diagnostico}</p>
                            <p style={{ fontSize: '13px', color: '#666' }}><strong>Tratamiento:</strong> {item.tratamiento}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Vacunas */}
                  {(tipoReporte === 'completo' || tipoReporte === 'vacunas') && (
                    <div style={{ marginBottom: '24px' }}>
                      <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>💉 Calendario de vacunas</h4>
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ background: '#FEF3E8' }}>
                              <th style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>Vacuna</th>
                              <th style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>Fecha aplicación</th>
                              <th style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>Próxima dosis</th>
                              <th style={{ padding: '10px', textAlign: 'left', fontSize: '12px' }}>Estado</th>
                            </tr>
                          </thead>
                          <tbody>
                            {vacunas[mascotaSeleccionada.id]?.map((vac, idx) => (
                              <tr key={idx} style={{ borderBottom: '1px solid #F0F0F0' }}>
                                <td style={{ padding: '10px', fontSize: '13px' }}>{vac.nombre}</td>
                                <td style={{ padding: '10px', fontSize: '13px' }}>{vac.fecha}</td>
                                <td style={{ padding: '10px', fontSize: '13px' }}>{vac.proxima}</td>
                                <td style={{ padding: '10px', fontSize: '13px' }}>
                                  {vac.vencida ? (
                                    <span style={{ color: '#F44336', fontSize: '11px' }}>⚠️ Vencida</span>
                                  ) : vac.fecha === 'Pendiente' ? (
                                    <span style={{ color: '#FF9800', fontSize: '11px' }}>⏳ Pendiente</span>
                                  ) : (
                                    <span style={{ color: '#4CAF50', fontSize: '11px' }}>✓ Al día</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Gastos médicos */}
                  {(tipoReporte === 'completo' || tipoReporte === 'gastos') && (
                    <div>
                      <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>💰 Gastos médicos</h4>
                      <div style={{ padding: '16px', background: '#F9F9F9', borderRadius: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                          <span>Consultas veterinarias</span>
                          <span style={{ fontWeight: '600' }}>{formatCOP(gastosMedicos[mascotaSeleccionada.id]?.consultas || 0)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                          <span>Vacunas</span>
                          <span style={{ fontWeight: '600' }}>{formatCOP(gastosMedicos[mascotaSeleccionada.id]?.vacunas || 0)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                          <span>Medicamentos</span>
                          <span style={{ fontWeight: '600' }}>{formatCOP(gastosMedicos[mascotaSeleccionada.id]?.medicamentos || 0)}</span>
                        </div>
                        <div style={{ borderTop: '1px solid #E0E0E0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ fontWeight: '700' }}>Total</span>
                          <span style={{ fontWeight: '700', color: '#EC5B13' }}>{formatCOP(gastosMedicos[mascotaSeleccionada.id]?.total || 0)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ReportesMedicos