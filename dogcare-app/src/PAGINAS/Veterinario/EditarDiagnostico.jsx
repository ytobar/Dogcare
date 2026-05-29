// src/PAGINAS/Veterinario/EditarDiagnostico.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const EditarDiagnostico = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    fecha: '',
    tipo: 'consulta',
    diagnostico: '',
    tratamiento: '',
    medicamentos: '',
    proximaRevision: '',
    notas: ''
  })

  useEffect(() => {
    const loadDiagnostico = async () => {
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

      await cargarDiagnostico()
    }

    loadDiagnostico()
  }, [id])

  const cargarDiagnostico = async () => {
    setLoading(true)
    setError('')

    try {
      // GET /api/diagnosticos/:id
      const response = await api.get(`/diagnosticos/${id}`)

      if (response.success && response.diagnostico) {
        const diag = response.diagnostico
        setFormData({
          fecha: diag.fecha ? diag.fecha.split('T')[0] : '',
          tipo: diag.tipo || 'consulta',
          diagnostico: diag.diagnostico || '',
          tratamiento: diag.tratamiento || '',
          medicamentos: diag.medicamentos || '',
          proximaRevision: diag.proxima_revision ? diag.proxima_revision.split('T')[0] : '',
          notas: diag.notas || ''
        })
      } else {
        // Datos de ejemplo si no se encuentra
        setFormData({
          fecha: new Date().toISOString().split('T')[0],
          tipo: 'consulta',
          diagnostico: 'Paciente sano, peso estable, buena condición corporal.',
          tratamiento: 'Continuar con alimentación actual y ejercicio diario.',
          medicamentos: '',
          proximaRevision: '',
          notas: ''
        })
      }
    } catch (error) {
      console.error('Error cargando diagnóstico:', error)
      setError(error.message || 'Error al cargar el diagnóstico')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      // Validaciones
      if (!formData.diagnostico.trim()) {
        setError('El diagnóstico es obligatorio')
        setSaving(false)
        return
      }
      if (!formData.tratamiento.trim()) {
        setError('El tratamiento es obligatorio')
        setSaving(false)
        return
      }

      // PUT /api/diagnosticos/:id
      const response = await api.put(`/diagnosticos/${id}`, {
        fecha: formData.fecha,
        tipo: formData.tipo,
        diagnostico: formData.diagnostico,
        tratamiento: formData.tratamiento,
        medicamentos: formData.medicamentos,
        proxima_revision: formData.proximaRevision || null,
        notas: formData.notas
      })

      if (response.success) {
        alert('✅ Diagnóstico actualizado exitosamente')
        navigate(`/veterinario/detalle-diagnostico/${id}`)
      } else {
        setError(response.error || 'Error al actualizar el diagnóstico')
      }
    } catch (error) {
      console.error('Error actualizando diagnóstico:', error)
      setError(error.message || 'Error al actualizar el diagnóstico')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate(`/veterinario/detalle-diagnostico/${id}`)} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver al detalle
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
            <p>Cargando diagnóstico...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate(`/veterinario/detalle-diagnostico/${id}`)} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver al detalle
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Editar Diagnóstico</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Modifica la información del diagnóstico</p>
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
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>💊 Tratamiento *</label>
          <textarea
            rows="3"
            value={formData.tratamiento}
            onChange={(e) => setFormData({ ...formData, tratamiento: e.target.value })}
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
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <button
            type="button"
            onClick={() => navigate(`/veterinario/detalle-diagnostico/${id}`)}
            style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '40px',
              border: 'none',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white',
              cursor: saving ? 'not-allowed' : 'pointer',
              fontWeight: '500',
              opacity: saving ? 0.7 : 1
            }}
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </>
  )
}

export default EditarDiagnostico