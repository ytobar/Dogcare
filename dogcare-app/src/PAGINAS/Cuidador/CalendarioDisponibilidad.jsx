// src/PAGINAS/Cuidador/CalendarioDisponibilidad.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const CalendarioDisponibilidad = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedDay, setSelectedDay] = useState(null)
  const [customHours, setCustomHours] = useState({})
  const [disponibilidad, setDisponibilidad] = useState({
    dias: [],
    horarioInicio: '09:00',
    horarioFin: '18:00',
    anticipacion: 24,
    tipoDisponibilidad: 'diaria',
    horariosPersonalizados: {}
  })

  const diasSemana = [
    { id: 'lunes', nombre: 'Lunes', abrev: 'Lun' },
    { id: 'martes', nombre: 'Martes', abrev: 'Mar' },
    { id: 'miercoles', nombre: 'Miércoles', abrev: 'Mié' },
    { id: 'jueves', nombre: 'Jueves', abrev: 'Jue' },
    { id: 'viernes', nombre: 'Viernes', abrev: 'Vie' },
    { id: 'sabado', nombre: 'Sábado', abrev: 'Sáb' },
    { id: 'domingo', nombre: 'Domingo', abrev: 'Dom' }
  ]

  const horasDisponibles = []
  for (let i = 8; i <= 20; i++) {
    horasDisponibles.push(`${i.toString().padStart(2, '0')}:00`)
    horasDisponibles.push(`${i.toString().padStart(2, '0')}:30`)
  }

  useEffect(() => {
    const loadDisponibilidad = async () => {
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
      await cargarDisponibilidad()
    }

    loadDisponibilidad()
  }, [])

  const cargarDisponibilidad = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/cuidador/disponibilidad')

      if (response.success && response.disponibilidad) {
        const data = response.disponibilidad
        setDisponibilidad({
          dias: data.dias || ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'],
          horarioInicio: data.horario_inicio || '09:00',
          horarioFin: data.horario_fin || '18:00',
          anticipacion: data.anticipacion || 24,
          tipoDisponibilidad: data.tipo || 'diaria',
          horariosPersonalizados: data.horarios_personalizados || {}
        })
        setCustomHours(data.horarios_personalizados || {})
      } else {
        setDisponibilidad({
          dias: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'],
          horarioInicio: '09:00',
          horarioFin: '18:00',
          anticipacion: 24,
          tipoDisponibilidad: 'diaria',
          horariosPersonalizados: {}
        })
      }
    } catch (error) {
      console.error('Error cargando disponibilidad:', error)
      setError(error.message || 'Error al cargar la configuración')
    } finally {
      setLoading(false)
    }
  }

  const toggleDia = (diaId) => {
    if (disponibilidad.dias.includes(diaId)) {
      setDisponibilidad({
        ...disponibilidad,
        dias: disponibilidad.dias.filter(d => d !== diaId)
      })
      // Limpiar horarios personalizados del día eliminado
      const newCustomHours = { ...customHours }
      delete newCustomHours[diaId]
      setCustomHours(newCustomHours)
    } else {
      setDisponibilidad({
        ...disponibilidad,
        dias: [...disponibilidad.dias, diaId]
      })
    }
  }

  const guardarHorarioPersonalizado = () => {
    if (selectedDay && customHours[selectedDay]?.inicio && customHours[selectedDay]?.fin) {
      setDisponibilidad({
        ...disponibilidad,
        horariosPersonalizados: customHours
      })
      setSelectedDay(null)
      setSuccess(`✅ Horario personalizado guardado para ${diasSemana.find(d => d.id === selectedDay)?.nombre}`)
      setTimeout(() => setSuccess(''), 3000)
    }
  }

  const aplicarATodos = () => {
    const nuevosDias = [...disponibilidad.dias]
    const nuevosHorarios = {}

    nuevosDias.forEach(dia => {
      nuevosHorarios[dia] = {
        inicio: disponibilidad.horarioInicio,
        fin: disponibilidad.horarioFin
      }
    })

    setCustomHours(nuevosHorarios)
    setDisponibilidad({
      ...disponibilidad,
      horariosPersonalizados: nuevosHorarios
    })
    setSuccess('✅ Horario aplicado a todos los días')
    setTimeout(() => setSuccess(''), 3000)
  }

  const copiarHorario = (diaOrigen) => {
    const origen = customHours[diaOrigen] || { inicio: disponibilidad.horarioInicio, fin: disponibilidad.horarioFin }
    const nuevosHorarios = { ...customHours }

    disponibilidad.dias.forEach(dia => {
      if (dia !== diaOrigen) {
        nuevosHorarios[dia] = { ...origen }
      }
    })

    setCustomHours(nuevosHorarios)
    setDisponibilidad({
      ...disponibilidad,
      horariosPersonalizados: nuevosHorarios
    })
    setSuccess(`✅ Horario copiado de ${diasSemana.find(d => d.id === diaOrigen)?.nombre} a todos los días`)
    setTimeout(() => setSuccess(''), 3000)
  }

  const guardarDisponibilidad = async () => {
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (disponibilidad.dias.length === 0) {
        setError('Debes seleccionar al menos un día disponible')
        setSaving(false)
        return
      }

      if (disponibilidad.horarioInicio >= disponibilidad.horarioFin) {
        setError('La hora de inicio debe ser menor a la hora de fin')
        setSaving(false)
        return
      }

      const response = await api.put('/cuidador/disponibilidad', {
        dias: disponibilidad.dias,
        horario_inicio: disponibilidad.horarioInicio,
        horario_fin: disponibilidad.horarioFin,
        anticipacion: disponibilidad.anticipacion,
        tipo: disponibilidad.tipoDisponibilidad,
        horarios_personalizados: customHours
      })

      if (response.success) {
        setSuccess('✅ Disponibilidad guardada exitosamente')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.error || 'Error al guardar la disponibilidad')
      }
    } catch (error) {
      console.error('Error guardando disponibilidad:', error)
      setError(error.message || 'Error al guardar la configuración')
    } finally {
      setSaving(false)
    }
  }

  const getHorarioDia = (diaId) => {
    if (customHours[diaId]) {
      return `${customHours[diaId].inicio} - ${customHours[diaId].fin}`
    }
    return `${disponibilidad.horarioInicio} - ${disponibilidad.horarioFin}`
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/cuidador/dashboard')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver al Dashboard
        </button>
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
            <p>Cargando configuración...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/cuidador/dashboard')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver al Dashboard
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Mi Disponibilidad</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Configura los días y horarios en los que estás disponible</p>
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

      {success && (
        <div style={{
          backgroundColor: '#E8F5E9',
          color: '#2E7D32',
          padding: '12px 16px',
          borderRadius: '12px',
          marginBottom: '20px',
          fontSize: '14px'
        }}>
          ✅ {success}
        </div>
      )}

      <div style={{ maxWidth: '900px', margin: '0 auto', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>

        {/* Días de la semana */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>📅 Días disponibles</h3>
            {disponibilidad.dias.length > 0 && (
              <button
                onClick={() => setDisponibilidad({ ...disponibilidad, dias: [] })}
                style={{ background: 'none', border: 'none', color: '#F44336', fontSize: '12px', cursor: 'pointer' }}
              >
                Limpiar todos
              </button>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '12px' }}>
            {diasSemana.map(dia => (
              <button
                key={dia.id}
                onClick={() => toggleDia(dia.id)}
                style={{
                  padding: '12px 8px',
                  borderRadius: '30px',
                  border: disponibilidad.dias.includes(dia.id) ? 'none' : '1px solid #E0E0E0',
                  background: disponibilidad.dias.includes(dia.id) ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5',
                  color: disponibilidad.dias.includes(dia.id) ? 'white' : '#666',
                  cursor: 'pointer',
                  fontWeight: disponibilidad.dias.includes(dia.id) ? '600' : '400'
                }}
              >
                {dia.nombre}
              </button>
            ))}
          </div>
          {disponibilidad.dias.length === 0 && (
            <p style={{ fontSize: '12px', color: '#F44336', marginTop: '8px' }}>⚠️ Selecciona al menos un día para estar disponible</p>
          )}
        </div>

        {/* Horario general */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>⏰ Horario general</h3>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#999', marginBottom: '6px' }}>Hora de inicio</label>
              <input
                type="time"
                value={disponibilidad.horarioInicio}
                onChange={(e) => setDisponibilidad({ ...disponibilidad, horarioInicio: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#999', marginBottom: '6px' }}>Hora de fin</label>
              <input
                type="time"
                value={disponibilidad.horarioFin}
                onChange={(e) => setDisponibilidad({ ...disponibilidad, horarioFin: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
              />
            </div>
            <button
              onClick={aplicarATodos}
              style={{ marginTop: '24px', padding: '10px 20px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '13px' }}
            >
              📋 Aplicar a todos los días
            </button>
          </div>
        </div>

        {/* Horarios por día (vista de tabla) */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>📋 Vista por día</h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#FEF3E8' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Día</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Horario</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {diasSemana.map(dia => {
                  const isSelected = disponibilidad.dias.includes(dia.id)
                  if (!isSelected) return null

                  return (
                    <tr key={dia.id} style={{ borderBottom: '1px solid #F0F0F0' }}>
                      <td style={{ padding: '12px', fontWeight: '500' }}>{dia.nombre}</td>
                      <td style={{ padding: '12px' }}>
                        {selectedDay === dia.id ? (
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <input
                              type="time"
                              value={customHours[dia.id]?.inicio || disponibilidad.horarioInicio}
                              onChange={(e) => setCustomHours({ ...customHours, [dia.id]: { ...customHours[dia.id], inicio: e.target.value, fin: customHours[dia.id]?.fin || disponibilidad.horarioFin } })}
                              style={{ padding: '6px', borderRadius: '8px', border: '1px solid #E0E0E0', width: '100px' }}
                            />
                            <span>a</span>
                            <input
                              type="time"
                              value={customHours[dia.id]?.fin || disponibilidad.horarioFin}
                              onChange={(e) => setCustomHours({ ...customHours, [dia.id]: { ...customHours[dia.id], fin: e.target.value, inicio: customHours[dia.id]?.inicio || disponibilidad.horarioInicio } })}
                              style={{ padding: '6px', borderRadius: '8px', border: '1px solid #E0E0E0', width: '100px' }}
                            />
                            <button onClick={guardarHorarioPersonalizado} style={{ padding: '4px 12px', borderRadius: '20px', border: 'none', background: '#4CAF50', color: 'white', cursor: 'pointer', fontSize: '11px' }}>Guardar</button>
                            <button onClick={() => setSelectedDay(null)} style={{ padding: '4px 12px', borderRadius: '20px', border: '1px solid #ccc', background: 'transparent', cursor: 'pointer', fontSize: '11px' }}>Cancelar</button>
                          </div>
                        ) : (
                          <span>
                            {getHorarioDia(dia.id)}
                            {customHours[dia.id] && <span style={{ fontSize: '11px', color: '#EC5B13', marginLeft: '8px' }}>(personalizado)</span>}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <button
                          onClick={() => setSelectedDay(dia.id)}
                          style={{ padding: '4px 12px', borderRadius: '20px', border: '1px solid #2196F3', background: 'transparent', color: '#2196F3', cursor: 'pointer', fontSize: '11px', marginRight: '8px' }}
                        >
                          ✏️ Personalizar
                        </button>
                        <button
                          onClick={() => copiarHorario(dia.id)}
                          style={{ padding: '4px 12px', borderRadius: '20px', border: '1px solid #FF9800', background: 'transparent', color: '#FF9800', cursor: 'pointer', fontSize: '11px' }}
                        >
                          📋 Copiar a todos
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {disponibilidad.dias.length === 0 && (
            <p style={{ textAlign: 'center', padding: '20px', color: '#999', fontSize: '13px' }}>Selecciona días arriba para ver los horarios</p>
          )}
        </div>

        {/* Anticipación */}
        <div style={{ marginBottom: '28px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>⏳ Anticipación para agendar</h3>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[12, 24, 48, 72].map(horas => (
              <button
                key={horas}
                onClick={() => setDisponibilidad({ ...disponibilidad, anticipacion: horas })}
                style={{
                  padding: '10px 20px',
                  borderRadius: '30px',
                  border: disponibilidad.anticipacion === horas ? 'none' : '1px solid #E0E0E0',
                  background: disponibilidad.anticipacion === horas ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F5F5F5',
                  color: disponibilidad.anticipacion === horas ? 'white' : '#666',
                  cursor: 'pointer'
                }}
              >
                {horas} horas
              </button>
            ))}
          </div>
          <p style={{ fontSize: '11px', color: '#999', marginTop: '8px' }}>
            Los clientes podrán agendar citas con al menos esta anticipación
          </p>
        </div>

        {/* Tipo de disponibilidad */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>📋 Tipo de disponibilidad</h3>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {[
              { id: 'diaria', label: 'Diaria', desc: 'Disponible todos los días seleccionados', icon: '📅' },
              { id: 'semanal', label: 'Semanal', desc: 'Disponible solo ciertas semanas', icon: '📆' },
              { id: 'mensual', label: 'Mensual', desc: 'Disponible por días específicos del mes', icon: '🗓️' }
            ].map(tipo => (
              <button
                key={tipo.id}
                onClick={() => setDisponibilidad({ ...disponibilidad, tipoDisponibilidad: tipo.id })}
                style={{
                  flex: 1,
                  padding: '16px',
                  borderRadius: '16px',
                  border: disponibilidad.tipoDisponibilidad === tipo.id ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                  background: disponibilidad.tipoDisponibilidad === tipo.id ? '#FEF3E8' : 'white',
                  cursor: 'pointer',
                  textAlign: 'center'
                }}
              >
                <span style={{ fontSize: '28px', display: 'block' }}>{tipo.icon}</span>
                <p style={{ fontWeight: '600', margin: '8px 0 4px 0' }}>{tipo.label}</p>
                <p style={{ fontSize: '11px', color: '#999', margin: 0 }}>{tipo.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Botón guardar */}
        <button
          onClick={guardarDisponibilidad}
          disabled={saving}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: '40px',
            border: 'none',
            background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
            color: 'white',
            cursor: saving ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            fontSize: '16px',
            opacity: saving ? 0.7 : 1
          }}
        >
          {saving ? 'Guardando...' : '💾 Guardar configuración'}
        </button>
      </div>
    </>
  )
}

export default CalendarioDisponibilidad