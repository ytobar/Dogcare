// src/PAGINAS/Cliente/MisPerros.jsx
import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const MisPerros = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mascotas, setMascotas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadUserAndPets = async () => {
      // Verificar autenticación
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }
      setUser(userData)

      // Cargar mascotas desde el backend
      await loadPets()
    }

    loadUserAndPets()
  }, [])

  const loadPets = async () => {
    setLoading(true)
    setError('')

    try {
      // GET /api/pets - Obtener todas las mascotas del usuario
      const response = await api.get('/pets')

      if (response.success && response.pets) {
        // Convertir formato del backend al formato que usa el frontend
        const petsFormatted = response.pets.map(pet => ({
          id: pet.id,
          nombre: pet.name,
          raza: pet.breed || 'No especificada',
          edad: pet.age,
          peso: pet.weight,
          foto: pet.photo || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop',
          fechaNacimiento: pet.birth_date,
          microchip: pet.microchip || 'No registrado',
          vacunas: pet.vaccines || 'No registradas'
        }))

        setMascotas(petsFormatted)
      } else {
        setMascotas([])
      }
    } catch (error) {
      console.error('❌ Error cargando mascotas:', error)
      setError(error.message || 'Error al cargar las mascotas')
      setMascotas([])
    } finally {
      setLoading(false)
    }
  }

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 'Edad no disponible'
    const nacimiento = new Date(fechaNacimiento)
    const hoy = new Date()
    let edad = hoy.getFullYear() - nacimiento.getFullYear()
    const mes = hoy.getMonth() - nacimiento.getMonth()
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--
    }
    return `${edad} ${edad === 1 ? 'año' : 'años'}`
  }

  // Mostrar loading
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
        <p style={{ color: '#666' }}>Cargando tus mascotas...</p>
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
      <button onClick={() => navigate('/cliente/dashboard')} style={{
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
        <span>←</span> Volver al Dashboard
      </button>

      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Mis Perros</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Gestiona la información de tus mascotas</p>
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

      {mascotas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>🐕</span>
          <p style={{ fontSize: '18px', fontWeight: '600', color: '#333', marginTop: '16px' }}>¡Aún no tienes mascotas registradas!</p>
          <p style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>Registra a tu primer amigo peludo para comenzar</p>
          <Link to="/cliente/registrar-mascota" style={{
            display: 'inline-block',
            marginTop: '24px',
            padding: '12px 28px',
            backgroundColor: '#EC5B13',
            color: 'white',
            borderRadius: '40px',
            textDecoration: 'none',
            fontWeight: '500'
          }}>
            + Registrar mi primera mascota
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px', marginBottom: '40px' }}>
          {mascotas.map(mascota => (
            <div key={mascota.id} style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
              <div style={{ display: 'flex', padding: '20px', gap: '20px', borderBottom: '1px solid #F0F0F0' }}>
                <div style={{ width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', backgroundColor: '#FEF3E8', border: '3px solid #EC5B13' }}>
                  <img
                    src={mascota.foto}
                    alt={mascota.nombre}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop'
                    }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#333333', marginBottom: '4px' }}>{mascota.nombre}</h2>
                  <p style={{ fontSize: '13px', color: '#666666', marginBottom: '4px' }}>{mascota.raza} • {calcularEdad(mascota.fechaNacimiento)}</p>
                  <p style={{ fontSize: '13px', color: '#EC5B13', fontWeight: '500' }}>⚖️ {mascota.peso} kg</p>
                </div>
              </div>
              <div style={{ padding: '12px 20px', backgroundColor: '#FEF3E8', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: '#666666' }}>💉 {mascota.vacunas}</span>
                <span style={{ fontSize: '12px', color: '#EC5B13' }}>🆔 {mascota.microchip}</span>
              </div>
              <div style={{ padding: '16px 20px', display: 'flex', gap: '12px' }}>
                <Link to={`/cliente/perfil-mascota/${mascota.id}`} style={{
                  flex: 1,
                  textAlign: 'center',
                  backgroundColor: '#EC5B13',
                  color: '#FFFFFF',
                  padding: '10px',
                  borderRadius: '30px',
                  textDecoration: 'none',
                  fontSize: '13px',
                  fontWeight: '500'
                }}>
                  Ver perfil
                </Link>
                <Link to={`/cliente/editar-mascota/${mascota.id}`} style={{
                  flex: 1,
                  textAlign: 'center',
                  backgroundColor: 'transparent',
                  color: '#EC5B13',
                  padding: '10px',
                  borderRadius: '30px',
                  textDecoration: 'none',
                  fontSize: '13px',
                  fontWeight: '500',
                  border: '1px solid #EC5B13'
                }}>
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {mascotas.length > 0 && (
        <div style={{ textAlign: 'center' }}>
          <Link to="/cliente/registrar-mascota" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: '#EC5B13',
            color: '#FFFFFF',
            padding: '12px 28px',
            borderRadius: '40px',
            textDecoration: 'none',
            fontWeight: '600',
            fontSize: '14px'
          }}>
            <span>+</span> Registrar nueva mascota
          </Link>
        </div>
      )}
    </>
  )
}

export default MisPerros