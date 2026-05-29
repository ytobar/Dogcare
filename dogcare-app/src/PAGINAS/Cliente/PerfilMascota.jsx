// src/PAGINAS/Cliente/PerfilMascota.jsx
import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const PerfilMascota = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('historial')
  const [mascota, setMascota] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadData = async () => {
      // Verificar autenticación
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }
      setUser(userData)

      // Cargar mascota desde el backend
      await loadPetData()
    }

    loadData()
  }, [id])

  const loadPetData = async () => {
    setLoading(true)
    setError('')

    try {
      // GET /api/pets/:id
      const response = await api.get(`/pets/${id}`)

      if (response.success && response.pet) {
        const pet = response.pet

        // Convertir formato del backend al formato del frontend
        const petFormatted = {
          id: pet.id,
          nombre: pet.name,
          raza: pet.breed || 'No especificada',
          fechaNacimiento: pet.birth_date || '',
          peso: pet.weight,
          color: pet.color || 'No especificado',
          alergias: pet.allergies || '',
          esterilizado: pet.neutered ? 'Sí' : 'No',
          microchip: pet.microchip || 'No registrado',
          foto: pet.photo || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300&h=300&fit=crop'
        }

        setMascota(petFormatted)
      } else {
        setError('Mascota no encontrada')
      }
    } catch (error) {
      console.error('❌ Error cargando mascota:', error)
      setError(error.message || 'Error al cargar los datos de la mascota')
    } finally {
      setLoading(false)
    }
  }

  // Calcular edad
  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 'No disponible'
    const nacimiento = new Date(fechaNacimiento)
    const hoy = new Date()
    let edad = hoy.getFullYear() - nacimiento.getFullYear()
    const mes = hoy.getMonth() - nacimiento.getMonth()
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--
    }
    return `${edad} ${edad === 1 ? 'año' : 'años'}`
  }

  const handleDelete = async () => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar a ${mascota?.nombre}? Esta acción no se puede deshacer.`)) {
      setLoading(true)
      try {
        // DELETE /api/pets/:id
        const response = await api.delete(`/pets/${id}`)

        if (response.success) {
          alert('Mascota eliminada exitosamente')
          navigate('/cliente/mis-perros')
        }
      } catch (error) {
        console.error('❌ Error eliminando mascota:', error)
        alert(error.message || 'Error al eliminar la mascota')
      } finally {
        setLoading(false)
      }
    }
  }

  if (loading) {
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
        <p style={{ color: '#666' }}>Cargando información de la mascota...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  if (error || !mascota) {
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
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>❌</span>
          <p style={{ fontSize: '18px', fontWeight: '600', color: '#333', marginTop: '16px' }}>{error || 'Mascota no encontrada'}</p>
          <Link to="/cliente/mis-perros" style={{
            display: 'inline-block',
            marginTop: '24px',
            padding: '12px 28px',
            backgroundColor: '#EC5B13',
            color: 'white',
            borderRadius: '40px',
            textDecoration: 'none',
            fontWeight: '500'
          }}>
            Ver mis perros
          </Link>
        </div>
      </>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Perfil de {mascota.nombre}</h1>
            <p style={{ fontSize: '14px', color: '#666666' }}>Información completa de tu mascota</p>
          </div>
          <button
            onClick={handleDelete}
            style={{
              backgroundColor: '#FFEBEE',
              color: '#C62828',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '30px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            🗑️ Eliminar mascota
          </button>
        </div>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '28px', padding: '28px', marginBottom: '32px', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ width: '130px', height: '130px', borderRadius: '50%', overflow: 'hidden', border: '4px solid #EC5B13', boxShadow: '0 8px 20px rgba(236,91,19,0.2)' }}>
              <img
                src={mascota.foto}
                alt={mascota.nombre}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300&h=300&fit=crop'
                }}
              />
            </div>
            <Link to={`/cliente/editar-mascota/${mascota.id}`} style={{
              position: 'absolute',
              bottom: '5px',
              right: '5px',
              backgroundColor: '#EC5B13',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid white',
              textDecoration: 'none'
            }}>
              <span style={{ fontSize: '16px', color: 'white' }}>✏️</span>
            </Link>
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>{mascota.nombre}</h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
              <span style={{ backgroundColor: '#FEF3E8', padding: '6px 14px', borderRadius: '30px', fontSize: '13px', fontWeight: '500' }}>{mascota.raza}</span>
              <span style={{ backgroundColor: '#FEF3E8', padding: '6px 14px', borderRadius: '30px', fontSize: '13px', fontWeight: '500' }}>{calcularEdad(mascota.fechaNacimiento)}</span>
              <span style={{ backgroundColor: '#FEF3E8', padding: '6px 14px', borderRadius: '30px', fontSize: '13px', fontWeight: '500' }}>{mascota.peso} kg</span>
              <span style={{ backgroundColor: '#FEF3E8', padding: '6px 14px', borderRadius: '30px', fontSize: '13px', fontWeight: '500' }}>{mascota.color}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: '#666666' }}>
              <span>📅 Nacimiento: <strong style={{ color: '#333333' }}>{mascota.fechaNacimiento ? new Date(mascota.fechaNacimiento).toLocaleDateString('es-ES') : 'No especificada'}</strong></span>
              <span>🔢 Microchip: <strong style={{ color: '#333333' }}>{mascota.microchip}</strong></span>
              <span>{mascota.esterilizado === 'Sí' ? '✅ Esterilizado' : '⚪ No esterilizado'}</span>
              {mascota.alergias && mascota.alergias !== '' && <span>⚠️ Alergias: <strong style={{ color: '#EC5B13' }}>{mascota.alergias}</strong></span>}
            </div>
          </div>
        </div>
      </div>

      {/* Pestañas */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #F0F0F0', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { key: 'historial', label: '📋 Historial médico' },
          { key: 'vacunas', label: '💉 Vacunas' },
          { key: 'consultas', label: '📅 Próximas citas' },
          { key: 'documentos', label: '📄 Documentos' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '12px 24px',
              background: 'none',
              border: 'none',
              fontSize: '15px',
              fontWeight: activeTab === tab.key ? '600' : '500',
              color: activeTab === tab.key ? '#EC5B13' : '#666666',
              cursor: 'pointer',
              position: 'relative'
            }}
          >
            {tab.label}
            {activeTab === tab.key && <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#EC5B13', borderRadius: '2px' }} />}
          </button>
        ))}
      </div>

      {/* Contenido de pestañas */}
      <div>
        {activeTab === 'historial' && (
          <div style={{ background: 'white', borderRadius: '20px', padding: '24px', textAlign: 'center' }}>
            <span style={{ fontSize: '48px' }}>📋</span>
            <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No hay historial médico registrado</p>
            <p style={{ fontSize: '13px', color: '#999' }}>Las consultas veterinarias aparecerán aquí</p>
          </div>
        )}

        {activeTab === 'vacunas' && (
          <div style={{ background: 'white', borderRadius: '20px', padding: '24px', textAlign: 'center' }}>
            <span style={{ fontSize: '48px' }}>💉</span>
            <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No hay vacunas registradas</p>
            <p style={{ fontSize: '13px', color: '#999' }}>Registra las vacunas de tu mascota</p>
          </div>
        )}

        {activeTab === 'consultas' && (
          <div style={{ background: 'white', borderRadius: '20px', padding: '24px', textAlign: 'center' }}>
            <span style={{ fontSize: '48px' }}>📅</span>
            <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No hay citas programadas</p>
            <Link to="/cliente/agendar-cita" style={{ display: 'inline-block', marginTop: '16px', color: '#EC5B13', textDecoration: 'none', fontWeight: '500' }}>Agendar una cita →</Link>
          </div>
        )}

        {activeTab === 'documentos' && (
          <div style={{ background: 'white', borderRadius: '20px', padding: '24px', textAlign: 'center' }}>
            <span style={{ fontSize: '48px' }}>📄</span>
            <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No hay documentos adjuntos</p>
            <button style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer' }}>+ Subir documento</button>
          </div>
        )}
      </div>
    </>
  )
}

export default PerfilMascota