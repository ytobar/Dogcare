// src/PAGINAS/Veterinario/EditarGuia.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const EditarGuia = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    titulo: '',
    categoria: 'heridas',
    descripcion: '',
    pasos: [''],
    consejos: '',
    cuandoIrAlVet: ''
  })

  useEffect(() => {
    const loadGuia = async () => {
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

      await cargarGuia()
    }

    loadGuia()
  }, [id])

  const cargarGuia = async () => {
    setLoading(true)
    setError('')

    try {
      // GET /api/veterinario/guias/:id
      const response = await api.get(`/veterinario/guias/${id}`)

      if (response.success && response.guia) {
        const guia = response.guia
        setFormData({
          titulo: guia.titulo || '',
          categoria: guia.categoria || 'heridas',
          descripcion: guia.descripcion || '',
          pasos: guia.pasos || [''],
          consejos: guia.consejos || '',
          cuandoIrAlVet: guia.cuando_ir_al_vet || ''
        })
      } else {
        setError('Guía no encontrada')
      }
    } catch (error) {
      console.error('Error cargando guía:', error)
      setError(error.message || 'Error al cargar la guía')
    } finally {
      setLoading(false)
    }
  }

  const actualizarGuia = async () => {
    setSaving(true)
    setError('')

    try {
      // Validaciones
      if (!formData.titulo.trim()) {
        setError('El título es obligatorio')
        setSaving(false)
        return false
      }
      if (!formData.descripcion.trim()) {
        setError('La descripción es obligatoria')
        setSaving(false)
        return false
      }

      const pasosFiltrados = formData.pasos.filter(p => p.trim() !== '')

      // PUT /api/veterinario/guias/:id
      const response = await api.put(`/veterinario/guias/${id}`, {
        titulo: formData.titulo,
        categoria: formData.categoria,
        descripcion: formData.descripcion,
        pasos: pasosFiltrados,
        consejos: formData.consejos,
        cuando_ir_al_vet: formData.cuandoIrAlVet
      })

      if (response.success) {
        return true
      } else {
        setError(response.error || 'Error al actualizar la guía')
        return false
      }
    } catch (error) {
      console.error('Error actualizando guía:', error)
      setError(error.message || 'Error al actualizar la guía')
      return false
    } finally {
      setSaving(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const success = await actualizarGuia()

    if (success) {
      alert('✅ Guía actualizada exitosamente')
      navigate('/veterinario/gestion-guias')
    }
  }

  const addPaso = () => {
    setFormData({ ...formData, pasos: [...formData.pasos, ''] })
  }

  const updatePaso = (index, value) => {
    const newPasos = [...formData.pasos]
    newPasos[index] = value
    setFormData({ ...formData, pasos: newPasos })
  }

  const removePaso = (index) => {
    const newPasos = formData.pasos.filter((_, i) => i !== index)
    setFormData({ ...formData, pasos: newPasos })
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/veterinario/gestion-guias')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a gestión de guías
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
            <p>Cargando guía...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  if (error && !formData.titulo) {
    return (
      <>
        <button onClick={() => navigate('/veterinario/gestion-guias')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a gestión de guías
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>❌</span>
          <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error}</p>
          <button onClick={() => navigate('/veterinario/gestion-guias')} style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '30px', background: '#EC5B13', color: 'white', border: 'none', cursor: 'pointer' }}>Volver</button>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/veterinario/gestion-guias')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver a gestión de guías
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Editar Guía</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Modifica el contenido de la guía</p>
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

      <form onSubmit={handleSubmit} style={{ maxWidth: '800px', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📝 Título *</label>
          <input
            type="text"
            value={formData.titulo}
            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📂 Categoría</label>
          <select
            value={formData.categoria}
            onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
          >
            <option value="heridas">Heridas</option>
            <option value="intoxicacion">Intoxicación</option>
            <option value="rcp">RCP</option>
            <option value="golpe-calor">Golpe de calor</option>
            <option value="convulsiones">Convulsiones</option>
          </select>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📋 Descripción *</label>
          <textarea
            rows="2"
            value={formData.descripcion}
            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📝 Pasos</label>
          {formData.pasos.map((paso, index) => (
            <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <span style={{ background: '#FEF3E8', padding: '8px 12px', borderRadius: '12px', minWidth: '30px', textAlign: 'center' }}>{index + 1}</span>
              <input
                type="text"
                value={paso}
                onChange={(e) => updatePaso(index, e.target.value)}
                style={{ flex: 1, padding: '8px 12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
              />
              {formData.pasos.length > 1 && (
                <button type="button" onClick={() => removePaso(index)} style={{ padding: '8px 12px', borderRadius: '12px', border: '1px solid #F44336', background: 'transparent', color: '#F44336', cursor: 'pointer' }}>✕</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addPaso} style={{ marginTop: '8px', padding: '8px 16px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '13px' }}>+ Añadir paso</button>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>💡 Consejos</label>
          <textarea
            rows="3"
            value={formData.consejos}
            onChange={(e) => setFormData({ ...formData, consejos: e.target.value })}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>🏥 Cuándo ir al vet</label>
          <textarea
            rows="2"
            value={formData.cuandoIrAlVet}
            onChange={(e) => setFormData({ ...formData, cuandoIrAlVet: e.target.value })}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <button
            type="button"
            onClick={() => navigate('/veterinario/gestion-guias')}
            style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer', fontWeight: '500' }}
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

export default EditarGuia