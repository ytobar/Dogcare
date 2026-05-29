// src/PAGINAS/Veterinario/NuevaCitaVeterinario.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../../utils/api'

const NuevaCitaVeterinario = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    fecha: location.state?.fecha || new Date().toISOString().split('T')[0],
    hora: location.state?.hora || '',
    mascota: '',
    dueno: '',
    telefono: '',
    email: '',
    tipo: 'consulta',
    notas: ''
  })

  useEffect(() => {
    const checkAuth = async () => {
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
    }

    checkAuth()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validaciones
    if (!formData.mascota.trim()) {
      setError('El nombre de la mascota es obligatorio')
      setLoading(false)
      return
    }
    if (!formData.dueno.trim()) {
      setError('El nombre del dueño es obligatorio')
      setLoading(false)
      return
    }
    if (!formData.hora) {
      setError('La hora es obligatoria')
      setLoading(false)
      return
    }

    try {
      // Combinar fecha y hora
      const fechaHora = new Date(`${formData.fecha}T${formData.hora}:00`)

      // POST /api/veterinario/citas
      const response = await api.post('/veterinario/citas', {
        mascota: formData.mascota,
        dueno: formData.dueno,
        telefono: formData.telefono,
        email: formData.email,
        appointment_date: fechaHora.toISOString(),
        service_type: formData.tipo,
        notes: formData.notas
      })

      if (response.success) {
        alert('✅ Cita agendada exitosamente')
        navigate('/veterinario/agenda')
      } else {
        setError(response.error || 'Error al agendar la cita')
      }
    } catch (error) {
      console.error('Error agendando cita:', error)
      setError(error.message || 'Error al agendar la cita')
    } finally {
      setLoading(false)
    }
  }

  // Verificar si la hora es válida (entre 08:00 y 20:00)
  const horaInvalida = () => {
    if (!formData.hora) return false
    const horaNum = parseInt(formData.hora.split(':')[0])
    return horaNum < 8 || horaNum > 20
  }

  return (
    <>
      <button onClick={() => navigate('/veterinario/agenda')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver a la agenda
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Agendar Nueva Cita</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Completa los datos para agendar una cita</p>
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

      <form onSubmit={handleSubmit} style={{ maxWidth: '600px', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📅 Fecha</label>
          <input
            type="date"
            value={formData.fecha}
            onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
            min={new Date().toISOString().split('T')[0]}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>⏰ Hora *</label>
          <input
            type="time"
            value={formData.hora}
            onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
            min="08:00"
            max="20:00"
            step="1800"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '12px',
              border: `1px solid ${horaInvalida() ? '#F44336' : '#E0E0E0'}`,
              backgroundColor: horaInvalida() ? '#FFEBEE' : 'white'
            }}
            required
          />
          {horaInvalida() && (
            <p style={{ fontSize: '11px', color: '#F44336', marginTop: '4px' }}>Horario disponible: 08:00 - 20:00</p>
          )}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>🐕 Nombre de la mascota *</label>
          <input
            type="text"
            value={formData.mascota}
            onChange={(e) => setFormData({ ...formData, mascota: e.target.value })}
            placeholder="Ej: Max"
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>👤 Nombre del dueño *</label>
          <input
            type="text"
            value={formData.dueno}
            onChange={(e) => setFormData({ ...formData, dueno: e.target.value })}
            placeholder="Ej: Juan Pérez"
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📧 Correo electrónico</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="dueño@ejemplo.com"
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📞 Teléfono de contacto</label>
          <input
            type="tel"
            value={formData.telefono}
            onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
            placeholder="3001234567"
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>🏥 Tipo de consulta</label>
          <select
            value={formData.tipo}
            onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
          >
            <option value="consulta">Consulta general</option>
            <option value="vacunacion">Vacunación</option>
            <option value="control">Control de seguimiento</option>
            <option value="emergencia">Emergencia</option>
            <option value="cirugia">Cirugía</option>
          </select>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📝 Notas adicionales</label>
          <textarea
            rows="3"
            value={formData.notas}
            onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
            placeholder="Información adicional sobre la cita..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <button
            type="button"
            onClick={() => navigate('/veterinario/agenda')}
            style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading || horaInvalida()}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '40px',
              border: 'none',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white',
              cursor: (loading || horaInvalida()) ? 'not-allowed' : 'pointer',
              fontWeight: '500',
              opacity: (loading || horaInvalida()) ? 0.7 : 1
            }}
          >
            {loading ? 'Agendando...' : 'Agendar cita'}
          </button>
        </div>

        <div style={{ marginTop: '16px', padding: '12px', background: '#F5F5F5', borderRadius: '12px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>
            💡 <strong>Horario de atención:</strong> Lunes a Viernes de 8:00 a 20:00
          </p>
        </div>
      </form>
    </>
  )
}

export default NuevaCitaVeterinario