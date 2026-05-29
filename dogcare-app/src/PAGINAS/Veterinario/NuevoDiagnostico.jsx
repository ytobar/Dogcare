// src/PAGINAS/Veterinario/NuevoDiagnostico.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { vetApi } from '../../utils/api'

const NuevoDiagnostico = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Obtener el ID de la cita desde el estado de navegación
  const citaId = location.state?.citaId || null

  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    tipo: 'consulta',
    diagnostico: '',
    tratamiento: '',
    medicamentos: '',
    proximaRevision: '',
    notas: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Validaciones
      if (!formData.diagnostico.trim()) {
        setError('El diagnóstico es obligatorio')
        setLoading(false)
        return
      }
      if (!formData.tratamiento.trim()) {
        setError('El tratamiento es obligatorio')
        setLoading(false)
        return
      }

      console.log(`📝 Enviando diagnóstico para mascota ID: ${id}`)
      console.log('📦 Datos:', formData)

      // 1. Guardar diagnóstico
      const response = await vetApi.post(`/mascotas/${id}/diagnosticos`, {
        fecha: formData.fecha,
        tipo: formData.tipo,
        diagnostico: formData.diagnostico,
        tratamiento: formData.tratamiento,
        medicamentos: formData.medicamentos,
        proximaRevision: formData.proximaRevision || null,
        notas: formData.notas
      })

      console.log('📡 Respuesta diagnóstico:', response)

      if (response.success) {
        // 2. Si hay una cita asociada, marcarla como completada
        if (citaId) {
          console.log(`✅ Marcando cita ${citaId} como completada`)
          try {
            const completarResponse = await vetApi.put(`/citas/${citaId}/completar`)
            if (completarResponse.success) {
              console.log('✅ Cita marcada como completada')
            }
          } catch (citaError) {
            console.warn('⚠️ No se pudo marcar la cita como completada:', citaError)
          }
        }

        alert('✅ Diagnóstico guardado exitosamente')
        navigate(`/veterinario/perfil-mascota/${id}`)
      } else {
        setError(response.error || 'Error al guardar el diagnóstico')
      }
    } catch (error) {
      console.error('❌ Error guardando diagnóstico:', error)
      setError(error.response?.data?.error || error.message || 'Error al guardar el diagnóstico')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button onClick={() => navigate(`/veterinario/perfil-mascota/${id}`)} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver al perfil
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Nuevo Diagnóstico</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Registra un nuevo diagnóstico para el paciente</p>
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

      <form onSubmit={handleSubmit} style={{ maxWidth: '700px', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📅 Fecha</label>
          <input
            type="date"
            value={formData.fecha}
            onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>🏥 Tipo de consulta</label>
          <select
            value={formData.tipo}
            onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
          >
            <option value="consulta">Consulta general</option>
            <option value="vacunacion">Vacunación</option>
            <option value="emergencia">Emergencia</option>
            <option value="control">Control de seguimiento</option>
            <option value="cirugia">Cirugía</option>
          </select>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📋 Diagnóstico *</label>
          <textarea
            rows="3"
            value={formData.diagnostico}
            onChange={(e) => setFormData({ ...formData, diagnostico: e.target.value })}
            placeholder="Describe el diagnóstico..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>💊 Tratamiento recomendado *</label>
          <textarea
            rows="3"
            value={formData.tratamiento}
            onChange={(e) => setFormData({ ...formData, tratamiento: e.target.value })}
            placeholder="Indica el tratamiento..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>💊 Medicamentos recetados</label>
          <textarea
            rows="2"
            value={formData.medicamentos}
            onChange={(e) => setFormData({ ...formData, medicamentos: e.target.value })}
            placeholder="Lista de medicamentos y dosis..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📅 Próxima revisión</label>
          <input
            type="date"
            value={formData.proximaRevision}
            onChange={(e) => setFormData({ ...formData, proximaRevision: e.target.value })}
            min={formData.fecha}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📝 Notas adicionales</label>
          <textarea
            rows="2"
            value={formData.notas}
            onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
            placeholder="Observaciones adicionales..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <button
            type="button"
            onClick={() => navigate(`/veterinario/perfil-mascota/${id}`)}
            style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '40px',
              border: 'none',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: '500',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Guardando...' : 'Guardar diagnóstico'}
          </button>
        </div>
      </form>
    </>
  )
}

export default NuevoDiagnostico