// src/PAGINAS/Cuidador/RegistrarActividad.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import api from '../../utils/api'

const RegistrarActividad = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [contratacionInfo, setContratacionInfo] = useState(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [fotos, setFotos] = useState([])
  const [uploadingFoto, setUploadingFoto] = useState(false)
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    fecha: new Date().toISOString().split('T')[0],
    horaInicio: '',
    horaFin: '',
    notas: '',
    mascota: '',
    cliente: '',
    contratacionId: searchParams.get('contratacion') || location.state?.contratacionId || ''
  })

  useEffect(() => {
    const checkAuth = async () => {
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

      if (formData.contratacionId) {
        await cargarInfoContratacion(formData.contratacionId)
      }
    }

    checkAuth()
  }, [formData.contratacionId])

  const cargarInfoContratacion = async (id) => {
    try {
      const response = await api.get(`/cuidador/contrataciones/${id}`)
      if (response.success && response.contratacion) {
        const c = response.contratacion
        setContratacionInfo(c)
        setFormData(prev => ({
          ...prev,
          mascota: c.mascota || '',
          cliente: c.cliente || '',
          titulo: prev.titulo || `Servicio para ${c.mascota || 'mascota'}`
        }))
      }
    } catch (error) {
      console.error('Error cargando contratación:', error)
    }
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    setUploadingFoto(true)

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        alert('Solo se permiten archivos de imagen')
        continue
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no puede superar los 5MB')
        continue
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        setFotos(prev => [...prev, { url: reader.result, file, uploaded: false }])
      }
      reader.readAsDataURL(file)
    }

    setUploadingFoto(false)
  }

  const eliminarFoto = (index) => {
    setFotos(fotos.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validaciones
    if (!formData.titulo.trim()) {
      setError('El título es obligatorio')
      return
    }
    if (!formData.descripcion.trim()) {
      setError('La descripción es obligatoria')
      return
    }
    if (!formData.horaInicio || !formData.horaFin) {
      setError('Las horas de inicio y fin son obligatorias')
      return
    }
    if (formData.horaInicio >= formData.horaFin) {
      setError('La hora de inicio debe ser menor a la hora de fin')
      return
    }

    setShowConfirmModal(true)
  }

  const confirmarRegistro = async () => {
    setLoading(true)
    setError('')
    setShowConfirmModal(false)

    try {
      // Primero registrar la actividad
      const response = await api.post('/cuidador/actividades', {
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        fecha: formData.fecha,
        hora_inicio: formData.horaInicio,
        hora_fin: formData.horaFin,
        notas: formData.notas,
        mascota: formData.mascota,
        cliente: formData.cliente,
        fotos: fotos.map(f => f.url),
        contratacion_id: formData.contratacionId || null
      })

      if (response.success) {
        // Subir fotos al servidor
        for (const foto of fotos) {
          if (!foto.uploaded) {
            const formDataFoto = new FormData()
            formDataFoto.append('foto', foto.file)
            await api.post('/cuidador/actividades/upload-foto', formDataFoto, true, 'multipart/form-data')
            foto.uploaded = true
          }
        }

        // Si hay contratación asociada, actualizar su estado
        if (formData.contratacionId) {
          await api.put(`/cuidador/contrataciones/${formData.contratacionId}/estado`, {
            estado: 'completada'
          })
        }

        setSuccess('✅ Actividad registrada exitosamente')
        setTimeout(() => {
          navigate(`/cuidador/confirmacion-reporte`, {
            state: {
              actividad: response.actividad,
              fotos: fotos.map(f => f.url)
            }
          })
        }, 1500)
      } else {
        setError(response.error || 'Error al registrar la actividad')
      }
    } catch (error) {
      console.error('Error registrando actividad:', error)
      setError(error.message || 'Error al registrar la actividad')
    } finally {
      setLoading(false)
    }
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

  return (
    <>
      <button onClick={() => navigate('/cuidador/servicios-contratados')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver a Servicios Contratados
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Registrar Actividad</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Registra una actividad realizada para un cliente</p>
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

      {/* Información de la contratación */}
      {contratacionInfo && (
        <div style={{ background: '#FEF3E8', borderRadius: '16px', padding: '16px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <p style={{ fontSize: '12px', color: '#EC5B13', margin: 0 }}>Contratación #{contratacionInfo.id}</p>
              <p style={{ fontSize: '14px', fontWeight: '600', margin: '4px 0 0 0' }}>{contratacionInfo.mascota || 'Mascota'}</p>
              <p style={{ fontSize: '12px', color: '#666', margin: '2px 0 0 0' }}>Cliente: {contratacionInfo.cliente || 'Cliente'}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>Fecha original</p>
              <p style={{ fontSize: '14px', fontWeight: '500', margin: '4px 0 0 0' }}>{contratacionInfo.fecha}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ maxWidth: '700px', margin: '0 auto', background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>

        {/* Título */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Título de la actividad *</label>
          <input
            type="text"
            value={formData.titulo}
            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
            placeholder="Ej: Paseo matutino con Max"
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
            required
          />
        </div>

        {/* Descripción */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Descripción *</label>
          <textarea
            rows="3"
            value={formData.descripcion}
            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
            placeholder="Describe la actividad realizada..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
            required
          />
          <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
            💡 Incluye detalles como comportamiento, actividades realizadas, etc.
          </p>
        </div>

        {/* Fecha y Horas */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📅 Fecha</label>
            <input
              type="date"
              value={formData.fecha}
              onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
              max={new Date().toISOString().split('T')[0]}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>⏰ Hora inicio</label>
            <input
              type="time"
              value={formData.horaInicio}
              onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>⏰ Hora fin</label>
            <input
              type="time"
              value={formData.horaFin}
              onChange={(e) => setFormData({ ...formData, horaFin: e.target.value })}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
              required
            />
          </div>
        </div>

        {/* Mascota y Cliente */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>🐕 Mascota</label>
            <input
              type="text"
              value={formData.mascota}
              onChange={(e) => setFormData({ ...formData, mascota: e.target.value })}
              placeholder="Nombre de la mascota"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>👤 Cliente</label>
            <input
              type="text"
              value={formData.cliente}
              onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
              placeholder="Nombre del cliente"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px' }}
            />
          </div>
        </div>

        {/* Subir fotos */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📸 Fotos de la actividad</label>
          <div style={{
            border: '2px dashed #E0E0E0',
            borderRadius: '16px',
            padding: '20px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: '#FAFAFA'
          }}
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = '#EC5B13'; e.currentTarget.style.background = '#FEF3E8' }}
            onDragLeave={(e) => { e.currentTarget.style.borderColor = '#E0E0E0'; e.currentTarget.style.background = '#FAFAFA' }}
            onDrop={(e) => {
              e.preventDefault()
              e.currentTarget.style.borderColor = '#E0E0E0'
              e.currentTarget.style.background = '#FAFAFA'
              const files = Array.from(e.dataTransfer.files)
              const fileInput = document.getElementById('fotoInput')
              if (fileInput) {
                const dt = new DataTransfer()
                files.forEach(f => dt.items.add(f))
                fileInput.files = dt.files
                handleImageUpload({ target: { files: dt.files } })
              }
            }}>
            <input
              type="file"
              id="fotoInput"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            <label htmlFor="fotoInput" style={{ cursor: 'pointer', display: 'block' }}>
              <span style={{ fontSize: '40px' }}>📷</span>
              <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#666' }}>
                Haz clic o arrastra fotos aquí
              </p>
              <p style={{ fontSize: '11px', color: '#999', margin: '4px 0 0 0' }}>
                JPG, PNG hasta 5MB cada una
              </p>
            </label>
          </div>

          {uploadingFoto && (
            <div style={{ textAlign: 'center', padding: '10px' }}>
              <span>Subiendo fotos...</span>
            </div>
          )}

          {/* Galería de fotos */}
          {fotos.length > 0 && (
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '16px' }}>
              {fotos.map((foto, idx) => (
                <div key={idx} style={{ position: 'relative' }}>
                  <img
                    src={foto.url}
                    alt={`Foto ${idx + 1}`}
                    style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }}
                  />
                  <button
                    type="button"
                    onClick={() => eliminarFoto(idx)}
                    style={{
                      position: 'absolute',
                      top: '-8px',
                      right: '-8px',
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: '#F44336',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notas adicionales */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>📝 Notas adicionales</label>
          <textarea
            rows="3"
            value={formData.notas}
            onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
            placeholder="Observaciones adicionales, comportamiento de la mascota, recomendaciones..."
            style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }}
          />
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', gap: '16px' }}>
          <button
            type="button"
            onClick={() => navigate('/cuidador/servicios-contratados')}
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
            {loading ? 'Registrando...' : '📝 Registrar actividad'}
          </button>
        </div>
      </form>

      {/* Modal de confirmación */}
      {showConfirmModal && (
        <>
          <div
            onClick={() => setShowConfirmModal(false)}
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
            width: '380px',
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
              <h3 style={{ margin: 0, fontSize: '18px' }}>Confirmar registro</h3>
            </div>
            <div style={{ padding: '24px' }}>
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '8px' }}>
                ¿Estás seguro de que deseas registrar esta actividad?
              </p>
              <div style={{ background: '#F9F9F9', padding: '12px', borderRadius: '12px', marginTop: '16px' }}>
                <p style={{ margin: 0, fontSize: '13px', fontWeight: '500' }}>{formData.titulo}</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#666' }}>{formData.fecha} {formData.horaInicio} - {formData.horaFin}</p>
              </div>
              {fotos.length > 0 && (
                <p style={{ fontSize: '12px', color: '#EC5B13', marginTop: '12px' }}>📸 {fotos.length} foto(s) adjunta(s)</p>
              )}
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid #F0F0F0', display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowConfirmModal(false)}
                style={{ flex: 1, padding: '10px', borderRadius: '30px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}
              >
                Cancelar
              </button>
              <button
                onClick={confirmarRegistro}
                style={{ flex: 1, padding: '10px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer', fontWeight: '500' }}
              >
                Confirmar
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

export default RegistrarActividad