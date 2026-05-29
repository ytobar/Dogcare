// src/PAGINAS/Cliente/RegistrarMascota.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../../utils/api'

const RegistrarMascota = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    nombre: '',
    raza: '',
    fechaNacimiento: '',
    peso: '',
    color: '',
    alergias: '',
    esterilizado: 'No',
    microchip: '',
    foto: ''
  })
  const [previewImage, setPreviewImage] = useState(null)

  const editId = location.pathname.includes('/editar-mascota/')
    ? location.pathname.split('/').pop()
    : null

  useEffect(() => {
    // Verificar autenticación
    const userData = api.getCurrentUser()
    if (!userData) {
      navigate('/login')
      return
    }
    setUser(userData)

    // Si es edición, cargar datos de la mascota desde el backend
    if (editId) {
      loadPetData(editId)
    }
  }, [editId])

  const loadPetData = async (id) => {
    setLoading(true)
    try {
      // GET /api/pets/:id
      const response = await api.get(`/pets/${id}`)

      if (response.success && response.pet) {
        const pet = response.pet
        setFormData({
          nombre: pet.name || '',
          raza: pet.breed || '',
          fechaNacimiento: pet.birth_date || '',
          peso: pet.weight || '',
          color: pet.color || '',
          alergias: pet.allergies || '',
          esterilizado: pet.neutered ? 'Sí' : 'No',
          microchip: pet.microchip || '',
          foto: pet.photo || ''
        })
        setPreviewImage(pet.photo || null)
      }
    } catch (error) {
      console.error('Error cargando mascota:', error)
      setError(error.message || 'Error al cargar los datos de la mascota')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validaciones
    if (!formData.nombre || !formData.raza || !formData.fechaNacimiento || !formData.peso) {
      setError('Por favor completa todos los campos obligatorios')
      return
    }
    if (parseFloat(formData.peso) <= 0) {
      setError('El peso debe ser un número positivo')
      return
    }

    setLoading(true)

    try {
      // Preparar datos para el backend
      const petData = {
        name: formData.nombre,
        breed: formData.raza,
        age: calcularEdadDesdeFecha(formData.fechaNacimiento),
        weight: parseFloat(formData.peso),
        birth_date: formData.fechaNacimiento,
        color: formData.color,
        allergies: formData.alergias,
        neutered: formData.esterilizado === 'Sí',
        microchip: formData.microchip,
        photo: formData.foto || null
      }

      let response

      if (editId) {
        // PUT /api/pets/:id - Actualizar
        response = await api.put(`/pets/${editId}`, petData)
        if (response.success) {
          alert('Mascota actualizada exitosamente')
        }
      } else {
        // POST /api/pets - Crear nueva
        response = await api.post('/pets', petData)
        if (response.success) {
          alert('Mascota registrada exitosamente')
        }
      }

      navigate('/cliente/mis-perros')
    } catch (error) {
      console.error('Error guardando mascota:', error)
      setError(error.message || 'Error al guardar la mascota')
    } finally {
      setLoading(false)
    }
  }

  const calcularEdadDesdeFecha = (fechaNacimiento) => {
    if (!fechaNacimiento) return null
    const nacimiento = new Date(fechaNacimiento)
    const hoy = new Date()
    let edad = hoy.getFullYear() - nacimiento.getFullYear()
    const mes = hoy.getMonth() - nacimiento.getMonth()
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--
    }
    return edad
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
        alert('Solo se permiten archivos JPG o PNG')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewImage(reader.result)
        setFormData({ ...formData, foto: reader.result })
      }
      reader.readAsDataURL(file)
    }
  }

  if (loading && editId) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div style={{
          width: '50px',
          height: '50px',
          margin: '0 auto 20px',
          border: '3px solid #F3F3F3',
          borderTop: '3px solid #EC5B13',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ color: '#666' }}>Cargando datos de la mascota...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/cliente/mis-perros')} style={{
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
        <span>←</span> Volver a Mis Perros
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '4px' }}>
          {editId ? 'Editar Mascota' : 'Registrar nueva mascota'}
        </h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Completa los datos de tu mascota</p>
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

      <form onSubmit={handleSubmit} style={{
        maxWidth: '700px',
        background: 'white',
        borderRadius: '24px',
        padding: '32px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
      }}>
        {/* Foto */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <div style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              backgroundColor: '#FEF3E8',
              border: '2px solid #EC5B13',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              cursor: 'pointer'
            }} onClick={() => document.getElementById('fotoInput').click()}>
              {previewImage ? (
                <img src={previewImage} alt="Vista previa" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '40px', color: '#EC5B13' }}>📷</span>
              )}
            </div>
            <input
              type="file"
              id="fotoInput"
              accept="image/jpeg,image/png"
              style={{ display: 'none' }}
              onChange={handleImageChange}
            />
          </div>
          <p style={{ fontSize: '12px', color: '#666666', marginTop: '8px' }}>Toca para añadir foto (JPG/PNG)</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Nombre *</label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Ej: Max"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Raza *</label>
            <input
              type="text"
              value={formData.raza}
              onChange={(e) => setFormData({ ...formData, raza: e.target.value })}
              placeholder="Ej: Labrador"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Fecha de nacimiento *</label>
            <input
              type="date"
              value={formData.fechaNacimiento}
              onChange={(e) => setFormData({ ...formData, fechaNacimiento: e.target.value })}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Peso (kg) *</label>
            <input
              type="number"
              step="0.1"
              value={formData.peso}
              onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
              placeholder="Ej: 12.5"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Color</label>
            <input
              type="text"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              placeholder="Ej: Dorado"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>¿Esterilizado?</label>
            <select
              value={formData.esterilizado}
              onChange={(e) => setFormData({ ...formData, esterilizado: e.target.value })}
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
            >
              <option value="No">No</option>
              <option value="Sí">Sí</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Número de microchip</label>
            <input
              type="text"
              value={formData.microchip}
              onChange={(e) => setFormData({ ...formData, microchip: e.target.value })}
              placeholder="123456789012345"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
            />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333' }}>Alergias conocidas</label>
            <textarea
              rows="2"
              value={formData.alergias}
              onChange={(e) => setFormData({ ...formData, alergias: e.target.value })}
              placeholder="Ej: Pollo, ácaros, medicamentos..."
              style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', resize: 'vertical' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
          <button
            type="button"
            onClick={() => navigate('/cliente/mis-perros')}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '40px',
              border: '1px solid #E0E0E0',
              background: 'transparent',
              cursor: 'pointer',
              fontWeight: '500'
            }}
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
              fontWeight: '600',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Guardando...' : (editId ? 'Guardar cambios' : 'Registrar mascota')}
          </button>
        </div>
      </form>
    </>
  )
}

export default RegistrarMascota