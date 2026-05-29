// src/PAGINAS/Veterinario/CrearGuia.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const CrearGuia = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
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
    }

    checkAuth()
  }, [])

  const guardarGuia = async (guiaData, publicada) => {
    setLoading(true)
    setError('')

    try {
      // Validaciones
      if (!guiaData.titulo.trim()) {
        setError('El título es obligatorio')
        setLoading(false)
        return false
      }
      if (!guiaData.descripcion.trim()) {
        setError('La descripción es obligatoria')
        setLoading(false)
        return false
      }

      const pasosFiltrados = guiaData.pasos.filter(p => p.trim() !== '')

      // POST /api/veterinario/guias
      const response = await api.post('/veterinario/guias', {
        titulo: guiaData.titulo,
        categoria: guiaData.categoria,
        descripcion: guiaData.descripcion,
        pasos: pasosFiltrados,
        consejos: guiaData.consejos,
        cuando_ir_al_vet: guiaData.cuandoIrAlVet,
        publicada: publicada
      })

      if (response.success) {
        return true
      } else {
        setError(response.error || 'Error al guardar la guía')
        return false
      }
    } catch (error) {
      console.error('Error guardando guía:', error)
      setError(error.message || 'Error al guardar la guía')
      return false
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e, publicada) => {
    e.preventDefault()

    const success = await guardarGuia(formData, publicada)

    if (success) {
      alert(publicada ? '✅ Guía publicada exitosamente' : '📝 Guía guardada como borrador')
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
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Crear Nueva Guía</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Añade una guía de primeros auxilios</p>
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

      <form onSubmit={(e) => handleSubmit(e, false)} style={{ maxWidth: '800px', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📝 Título de la guía *</label>
          <input
            type="text"
            value={formData.titulo}
            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            placeholder="Ej: Cómo actuar ante una herida"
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
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📋 Descripción breve *</label>
          <textarea
            rows="2"
            value={formData.descripcion}
            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
            placeholder="Breve descripción de la guía..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
            required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📝 Pasos a seguir</label>
          {formData.pasos.map((paso, index) => (
            <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <span style={{ background: '#FEF3E8', padding: '8px 12px', borderRadius: '12px', minWidth: '30px', textAlign: 'center' }}>{index + 1}</span>
              <input
                type="text"
                value={paso}
                onChange={(e) => updatePaso(index, e.target.value)}
                placeholder={`Paso ${index + 1}`}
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
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>💡 Consejos importantes</label>
          <textarea
            rows="3"
            value={formData.consejos}
            onChange={(e) => setFormData({ ...formData, consejos: e.target.value })}
            placeholder="Consejos clave para esta situación..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>🏥 Cuándo acudir al veterinario</label>
          <textarea
            rows="2"
            value={formData.cuandoIrAlVet}
            onChange={(e) => setFormData({ ...formData, cuandoIrAlVet: e.target.value })}
            placeholder="Indicaciones sobre cuándo buscar atención veterinaria..."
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
            disabled={loading}
            style={{ flex: 1, padding: '12px', borderRadius: '40px', border: 'none', background: '#FF9800', color: 'white', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '500', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Guardando...' : '📝 Guardar como borrador'}
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={loading}
            style={{ flex: 1, padding: '12px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: '500', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? 'Guardando...' : '📢 Publicar guía'}
          </button>
        </div>
      </form>
    </>
  )
}

export default CrearGuia