// src/PAGINAS/Cuidador/EditarServicio.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const EditarServicio = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [previewData, setPreviewData] = useState(null)
  const [showPreview, setShowPreview] = useState(false)
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    precio: '',
    duracion: '1 hora',
    categoria: 'paseo',
    estado: 'activo'
  })
  const [duracionPersonalizada, setDuracionPersonalizada] = useState('')

  const duraciones = [
    { value: '30 minutos', label: '30 minutos', icon: '⏱️' },
    { value: '1 hora', label: '1 hora', icon: '🕐' },
    { value: '2 horas', label: '2 horas', icon: '🕑' },
    { value: '4 horas', label: '4 horas', icon: '🕓' },
    { value: 'Día completo', label: 'Día completo', icon: '📅' },
    { value: 'Personalizado', label: 'Personalizado', icon: '✏️' }
  ]

  const categorias = [
    { id: 'paseo', nombre: 'Paseo', icono: '🚶', descripcion: 'Paseo de perros, ejercicio diario', precioBase: 15000 },
    { id: 'cuidado', nombre: 'Cuidado en casa', icono: '🏠', descripcion: 'Cuidado de mascotas en tu domicilio', precioBase: 35000 },
    { id: 'baño', nombre: 'Baño y estética', icono: '🛁', descripcion: 'Baño, corte de uñas, limpieza', precioBase: 45000 },
    { id: 'adiestramiento', nombre: 'Adiestramiento', icono: '🎓', descripcion: 'Entrenamiento básico y avanzado', precioBase: 60000 },
    { id: 'veterinario', nombre: 'Acompañamiento veterinario', icono: '🩺', descripcion: 'Acompañamiento a consultas veterinarias', precioBase: 30000 }
  ]

  useEffect(() => {
    const loadServicio = async () => {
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

      await cargarServicio()
    }

    loadServicio()
  }, [id])

  const cargarServicio = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get(`/cuidador/servicios/${id}`)

      if (response.success && response.servicio) {
        const servicio = response.servicio
        const duracionValue = servicio.duracion
        const isCustomDuration = !duraciones.some(d => d.value === duracionValue)

        setFormData({
          titulo: servicio.titulo || '',
          descripcion: servicio.descripcion || '',
          precio: servicio.precio || '',
          duracion: isCustomDuration ? 'Personalizado' : (servicio.duracion || '1 hora'),
          categoria: servicio.categoria || 'paseo',
          estado: servicio.estado || 'activo'
        })

        if (isCustomDuration && duracionValue) {
          setDuracionPersonalizada(duracionValue)
        }
      } else {
        setError('Servicio no encontrado')
      }
    } catch (error) {
      console.error('Error cargando servicio:', error)
      setError(error.message || 'Error al cargar el servicio')
    } finally {
      setLoading(false)
    }
  }

  const handleCategoriaChange = (categoriaId) => {
    setFormData({ ...formData, categoria: categoriaId })
  }

  const handleDuracionChange = (value) => {
    if (value === 'Personalizado') {
      setFormData({ ...formData, duracion: '' })
    } else {
      setFormData({ ...formData, duracion: value })
    }
  }

  const handlePreview = () => {
    const categoria = categorias.find(c => c.id === formData.categoria)
    const duracionFinal = formData.duracion === '' && duracionPersonalizada ? duracionPersonalizada : formData.duracion

    setPreviewData({
      titulo: formData.titulo || 'Título del servicio',
      descripcion: formData.descripcion || 'Descripción del servicio',
      precio: formData.precio || 0,
      duracion: duracionFinal || 'No especificada',
      categoria: categoria?.nombre || 'General',
      categoriaIcono: categoria?.icono || '📋',
      estado: formData.estado
    })
    setShowPreview(true)
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    if (!formData.titulo.trim()) {
      setError('El título es obligatorio')
      setSaving(false)
      return
    }
    if (formData.titulo.length < 5) {
      setError('El título debe tener al menos 5 caracteres')
      setSaving(false)
      return
    }
    if (!formData.descripcion.trim()) {
      setError('La descripción es obligatoria')
      setSaving(false)
      return
    }
    if (formData.descripcion.length < 20) {
      setError('La descripción debe tener al menos 20 caracteres')
      setSaving(false)
      return
    }
    if (!formData.precio || parseInt(formData.precio) <= 0) {
      setError('El precio debe ser mayor a 0')
      setSaving(false)
      return
    }
    if (parseInt(formData.precio) < 5000) {
      setError('El precio mínimo es $5,000 COP')
      setSaving(false)
      return
    }

    let duracionFinal = formData.duracion
    if (formData.duracion === '' && duracionPersonalizada) {
      duracionFinal = duracionPersonalizada
    }
    if (!duracionFinal) {
      setError('La duración es obligatoria')
      setSaving(false)
      return
    }

    try {
      const response = await api.put(`/cuidador/servicios/${id}`, {
        titulo: formData.titulo.trim(),
        descripcion: formData.descripcion.trim(),
        precio: parseInt(formData.precio),
        duracion: duracionFinal,
        categoria: formData.categoria,
        estado: formData.estado
      })

      if (response.success) {
        setSuccess('✅ Servicio actualizado exitosamente')
        setTimeout(() => {
          navigate('/cuidador/mis-servicios')
        }, 1500)
      } else {
        setError(response.error || 'Error al actualizar el servicio')
      }
    } catch (error) {
      console.error('Error actualizando servicio:', error)
      setError(error.message || 'Error al actualizar el servicio')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/cuidador/mis-servicios')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a Mis Servicios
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
            <p>Cargando servicio...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  if (error && !formData.titulo) {
    return (
      <>
        <button onClick={() => navigate('/cuidador/mis-servicios')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a Mis Servicios
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>❌</span>
          <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error}</p>
          <button onClick={() => navigate('/cuidador/mis-servicios')} style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '30px', background: '#EC5B13', color: 'white', border: 'none', cursor: 'pointer' }}>Volver</button>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/cuidador/mis-servicios')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver a Mis Servicios
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Editar Servicio</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Modifica los datos del servicio</p>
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

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
        {/* Formulario */}
        <form onSubmit={handleSubmit} style={{ flex: 2, minWidth: '300px', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Título del servicio *</label>
            <input
              type="text"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              placeholder="Ej: Paseo de perros en el parque"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
              required
            />
            <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
              Mínimo 5 caracteres. Sé descriptivo para atraer más clientes.
            </p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Descripción *</label>
            <textarea
              rows="4"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              placeholder="Describe el servicio que ofreces, incluyendo qué incluye, qué no incluye..."
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
              required
            />
            <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
              Mínimo 20 caracteres. Una buena descripción aumenta las contrataciones.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Precio *</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666' }}>$</span>
                <input
                  type="number"
                  value={formData.precio}
                  onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                  min="5000"
                  step="1000"
                  style={{ width: '100%', padding: '12px 12px 12px 30px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
                  required
                />
              </div>
              <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Precio en COP. Mínimo $5,000</p>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Duración *</label>
              <select
                value={formData.duracion === '' ? 'Personalizado' : formData.duracion}
                onChange={(e) => handleDuracionChange(e.target.value)}
                style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
              >
                {duraciones.map(dup => (
                  <option key={dup.value} value={dup.value}>{dup.icon} {dup.label}</option>
                ))}
              </select>
              {formData.duracion === '' && (
                <input
                  type="text"
                  placeholder="Ej: 90 minutos"
                  value={duracionPersonalizada}
                  onChange={(e) => setDuracionPersonalizada(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', marginTop: '8px' }}
                />
              )}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Categoría</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
              {categorias.map(cat => (
                <div
                  key={cat.id}
                  onClick={() => handleCategoriaChange(cat.id)}
                  style={{
                    padding: '12px',
                    borderRadius: '16px',
                    border: formData.categoria === cat.id ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                    background: formData.categoria === cat.id ? '#FEF3E8' : 'white',
                    cursor: 'pointer',
                    textAlign: 'center'
                  }}
                >
                  <span style={{ fontSize: '24px', display: 'block' }}>{cat.icono}</span>
                  <p style={{ fontSize: '12px', fontWeight: formData.categoria === cat.id ? '600' : '400', margin: '8px 0 4px 0' }}>{cat.nombre}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Estado</label>
            <div style={{ display: 'flex', gap: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  value="activo"
                  checked={formData.estado === 'activo'}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                />
                <span>✅ Activo</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  value="inactivo"
                  checked={formData.estado === 'inactivo'}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                />
                <span>⏸️ Inactivo</span>
              </label>
            </div>
            <p style={{ fontSize: '11px', color: '#999', marginTop: '8px' }}>
              Los servicios inactivos no se muestran a los clientes.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <button
              type="button"
              onClick={handlePreview}
              style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #2196F3', background: 'transparent', color: '#2196F3', cursor: 'pointer' }}
            >
              👁️ Vista previa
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
              {saving ? 'Guardando...' : '💾 Guardar cambios'}
            </button>
          </div>
        </form>

        {/* Panel de consejos */}
        <div style={{ flex: 1, minWidth: '250px' }}>
          <div style={{ background: 'linear-gradient(135deg, #FEF3E8, #FFF5F0)', borderRadius: '24px', padding: '24px', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>💡 Consejos para mejorar</h3>
            <ul style={{ margin: 0, paddingLeft: '20px', color: '#666', fontSize: '13px', lineHeight: '1.8' }}>
              <li>📝 Usa un título claro y descriptivo</li>
              <li>📋 Describe qué incluye el servicio</li>
              <li>💰 Establece un precio justo y competitivo</li>
              <li>⭐ Pide reseñas a tus clientes</li>
              <li>📸 Agrega fotos de tu trabajo</li>
            </ul>
          </div>
          <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>📊 Precios sugeridos</h3>
            {categorias.map(cat => (
              <div key={cat.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F0F0F0' }}>
                <span>{cat.icono} {cat.nombre}</span>
                <span style={{ fontWeight: '600', color: '#EC5B13' }}>{formatCOP(cat.precioBase)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal de vista previa */}
      {showPreview && previewData && (
        <>
          <div
            onClick={() => setShowPreview(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(4px)',
              zIndex: 999
            }}
          />
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '400px',
            maxWidth: '90%',
            backgroundColor: 'white',
            borderRadius: '24px',
            zIndex: 1000,
            overflow: 'hidden',
            animation: 'slideUp 0.3s ease'
          }}>
            <div style={{
              padding: '20px 24px',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white'
            }}>
              <h3 style={{ margin: 0, fontSize: '18px' }}>📋 Vista previa del servicio</h3>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <span style={{ fontSize: '32px' }}>{previewData.categoriaIcono}</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '18px' }}>{previewData.titulo}</h4>
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#EC5B13' }}>{previewData.categoria}</p>
                </div>
              </div>
              <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>{previewData.descripcion}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span>💰 Precio</span>
                <span style={{ fontWeight: '600', color: '#EC5B13' }}>{formatCOP(previewData.precio)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span>⏰ Duración</span>
                <span>{previewData.duracion}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>📌 Estado</span>
                <span style={{ color: previewData.estado === 'activo' ? '#4CAF50' : '#FF9800' }}>
                  {previewData.estado === 'activo' ? '✅ Activo' : '⏸️ Inactivo'}
                </span>
              </div>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid #F0F0F0', textAlign: 'center' }}>
              <button
                onClick={() => setShowPreview(false)}
                style={{ padding: '10px 24px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer' }}
              >
                Cerrar vista previa
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translate(-50%, -40%);
          }
          to {
            opacity: 1;
            transform: translate(-50%, -50%);
          }
        }
      `}</style>
    </>
  )
}

export default EditarServicio