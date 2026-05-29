// src/PAGINAS/Veterinario/PerfilMascotaVet.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api, { vetApi } from '../../utils/api'

const PerfilMascotaVet = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('info')
  const [mascota, setMascota] = useState(null)
  const [historial, setHistorial] = useState([])
  const [citasPendientes, setCitasPendientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [completandoCita, setCompletandoCita] = useState(false)

  useEffect(() => {
    const loadMascota = async () => {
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
      await cargarMascota()
      await cargarHistorial()
      await cargarCitasPendientes()
      setLoading(false)
    }

    loadMascota()
  }, [id])

  const cargarMascota = async () => {
    try {
      console.log(`🔍 Cargando mascota con ID: ${id}`)
      const response = await vetApi.get(`/mascota/${id}`)

      console.log('📡 Respuesta mascota completa:', response)

      if (response.success && response.mascota) {
        const masc = response.mascota
        console.log('✅ Mascota encontrada:', masc)

        setMascota({
          id: masc.id || id,
          nombre: masc.nombre || masc.name || 'Nombre no disponible',
          raza: masc.raza || masc.breed || 'No especificada',
          edad: masc.edad || calcularEdadDesdeFecha(masc.birth_date) || 'No disponible',
          peso: masc.peso || masc.weight || 'No especificado',
          color: masc.color || 'No especificado',
          microchip: masc.microchip || 'No registrado',
          dueno: masc.owner_name || masc.dueno || 'No registrado',
          telefono: masc.owner_phone || masc.telefono || 'No registrado',
          email: masc.owner_email || masc.email || 'No registrado',
          alergias: masc.allergies || masc.alergias || 'Ninguna',
          esterilizado: masc.neutered === 'Sí' || masc.neutered === true ? 'Sí' : 'No',
          imagen: masc.foto || masc.photo || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop',
          estado: masc.hasHistory ? 'historial disponible' : 'saludable'
        })
      } else {
        console.error('❌ No se encontró la mascota en la respuesta')
        setError('Mascota no encontrada')
      }
    } catch (error) {
      console.error('❌ Error cargando mascota:', error)
      setError(error.message || 'Error al cargar los datos de la mascota')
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
    return `${edad} ${edad === 1 ? 'año' : 'años'}`
  }

  const cargarHistorial = async () => {
    try {
      console.log(`🔍 Cargando historial para mascota ID: ${id}`)
      const response = await vetApi.get(`/mascota/${id}/historial`)

      console.log('📡 Respuesta historial:', response)

      if (response.success && response.historial && response.historial.length > 0) {
        console.log(`✅ Encontrados ${response.historial.length} diagnósticos`)

        const historialFormateado = response.historial.map(item => ({
          id: item.id,
          fecha: item.fecha,
          tipo: item.tipo === 'consulta' ? 'Consulta veterinaria' :
            item.tipo === 'vacunacion' ? 'Vacunación' :
              item.tipo === 'emergencia' ? 'Emergencia' :
                item.tipo === 'control' ? 'Control de seguimiento' :
                  item.tipo === 'cirugia' ? 'Cirugía' : 'Consulta general',
          diagnostico: item.diagnostico || 'Sin diagnóstico',
          tratamiento: item.tratamiento || 'No especificado',
          medicamentos: item.medicamentos || 'No especificados',
          notas: item.notas || '',
          veterinario: item.veterinario || 'Veterinario',
          proximaRevision: item.proximaRevision || null
        }))

        console.log('📋 Historial formateado:', historialFormateado)
        setHistorial(historialFormateado)
      } else {
        console.log('📋 No hay historial para esta mascota')
        setHistorial([])
      }
    } catch (error) {
      console.error('❌ Error cargando historial:', error)
      setHistorial([])
    }
  }

  const cargarCitasPendientes = async () => {
    try {
      const hoy = new Date().toISOString().split('T')[0]
      const response = await vetApi.get(`/citas?fecha=${hoy}`)

      if (response.success && response.citas) {
        const pendientes = response.citas.filter(cita =>
          cita.mascotaId === parseInt(id) && cita.estado === 'pendiente'
        )
        setCitasPendientes(pendientes)
        console.log(`📅 Citas pendientes para ${mascota?.nombre}: ${pendientes.length}`)
      }
    } catch (error) {
      console.error('Error cargando citas pendientes:', error)
    }
  }

  const marcarCitaCompletada = async (citaId) => {
    if (window.confirm('¿Marcar esta cita como completada?')) {
      setCompletandoCita(true)
      try {
        const response = await vetApi.put(`/citas/${citaId}/completar`)

        if (response.success) {
          alert('✅ Cita marcada como completada')
          await cargarCitasPendientes()
          // Recargar la página para actualizar el dashboard
          window.location.reload()
        } else {
          alert('Error al marcar la cita')
        }
      } catch (error) {
        console.error('Error:', error)
        alert('Error al marcar la cita')
      } finally {
        setCompletandoCita(false)
      }
    }
  }

  const eliminarDiagnostico = async (diagnosticoId) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este diagnóstico?')) {
      try {
        const response = await vetApi.delete(`/diagnosticos/${diagnosticoId}`)

        if (response.success) {
          await cargarHistorial()
          alert('Diagnóstico eliminado exitosamente')
        } else {
          alert('Error al eliminar el diagnóstico')
        }
      } catch (error) {
        console.error('Error eliminando diagnóstico:', error)
        alert('Error al eliminar el diagnóstico')
      }
    }
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/veterinario/buscar-pacientes')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a pacientes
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
            <p>Cargando perfil...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  if (error || !mascota) {
    return (
      <>
        <button onClick={() => navigate('/veterinario/buscar-pacientes')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver a pacientes
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>🐕</span>
          <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error || 'Paciente no encontrado'}</p>
          <button onClick={() => navigate('/veterinario/buscar-pacientes')} style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer' }}>Volver a buscar</button>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/veterinario/buscar-pacientes')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver a pacientes
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '4px' }}>Perfil de {mascota.nombre}</h1>
          <p style={{ fontSize: '14px', color: '#666666' }}>Historial médico y datos del paciente</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => navigate(`/veterinario/nuevo-diagnostico/${mascota.id}`)} style={{ padding: '12px 24px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '500' }}>
            + Nuevo diagnóstico
          </button>
        </div>
      </div>

      {/* Sección de Citas Pendientes */}
      {citasPendientes.length > 0 && (
        <div style={{ background: '#FFF3E0', borderRadius: '24px', padding: '20px', marginBottom: '24px', borderLeft: '4px solid #FF9800' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📅</span> Citas pendientes
          </h3>
          {citasPendientes.map(cita => (
            <div key={cita.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', borderRadius: '16px', padding: '12px 16px', marginBottom: '8px' }}>
              <div>
                <p style={{ margin: 0, fontWeight: '600' }}>{cita.hora} - {cita.tipo === 'veterinaria' ? 'Consulta veterinaria' : 'Servicio de cuidado'}</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#666' }}>Cliente: {cita.cliente}</p>
              </div>
              <button
                onClick={() => marcarCitaCompletada(cita.id)}
                disabled={completandoCita}
                style={{
                  padding: '8px 20px',
                  borderRadius: '30px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #4CAF50, #45a049)',
                  color: 'white',
                  cursor: completandoCita ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>✅</span> Marcar como atendida
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Información básica */}
      <div style={{ background: 'white', borderRadius: '24px', padding: '24px', marginBottom: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: '#FEF3E8', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <img
              src={mascota.imagen}
              alt={mascota.nombre}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Nombre</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.nombre}</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Raza</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.raza}</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Edad</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.edad}</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Peso</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.peso} kg</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Color</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.color}</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Microchip</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.microchip}</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Dueño</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.dueno}</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Teléfono</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.telefono}</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Alergias</span><p style={{ fontWeight: '600', margin: 0, color: mascota.alergias !== 'Ninguna' ? '#F44336' : '#4CAF50' }}>{mascota.alergias}</p></div>
              <div><span style={{ fontSize: '12px', color: '#999' }}>Esterilizado</span><p style={{ fontWeight: '600', margin: 0 }}>{mascota.esterilizado}</p></div>
            </div>
          </div>
        </div>
      </div>

      {/* Pestañas */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '2px solid #F0F0F0', marginBottom: '24px' }}>
        <button onClick={() => setActiveTab('info')} style={{
          padding: '12px 24px', background: 'none', border: 'none', fontSize: '15px',
          fontWeight: activeTab === 'info' ? '600' : '500', color: activeTab === 'info' ? '#EC5B13' : '#666',
          cursor: 'pointer', position: 'relative'
        }}>
          📋 Historial clínico
          {activeTab === 'info' && <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#EC5B13' }} />}
        </button>
        <button onClick={() => setActiveTab('vacunas')} style={{
          padding: '12px 24px', background: 'none', border: 'none', fontSize: '15px',
          fontWeight: activeTab === 'vacunas' ? '600' : '500', color: activeTab === 'vacunas' ? '#EC5B13' : '#666',
          cursor: 'pointer', position: 'relative'
        }}>
          💉 Vacunas
          {activeTab === 'vacunas' && <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#EC5B13' }} />}
        </button>
        <button onClick={() => setActiveTab('citas')} style={{
          padding: '12px 24px', background: 'none', border: 'none', fontSize: '15px',
          fontWeight: activeTab === 'citas' ? '600' : '500', color: activeTab === 'citas' ? '#EC5B13' : '#666',
          cursor: 'pointer', position: 'relative'
        }}>
          📅 Historial de citas
          {activeTab === 'citas' && <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#EC5B13' }} />}
        </button>
      </div>

      {/* Contenido - Historial clínico */}
      {activeTab === 'info' && (
        <div style={{ background: 'white', borderRadius: '20px', padding: '24px' }}>
          {historial.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {historial.map((diag, idx) => (
                <div key={diag.id || idx} style={{ padding: '16px', background: '#F9F9F9', borderRadius: '16px', borderLeft: '4px solid #EC5B13' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#EC5B13' }}>{diag.fecha}</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{ fontSize: '12px', background: '#FEF3E8', padding: '4px 12px', borderRadius: '20px' }}>{diag.tipo}</span>
                      <button
                        onClick={() => eliminarDiagnostico(diag.id)}
                        style={{ background: 'none', border: 'none', color: '#F44336', cursor: 'pointer', fontSize: '16px' }}
                        title="Eliminar diagnóstico"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <p style={{ fontSize: '14px', marginBottom: '4px' }}><strong>Diagnóstico:</strong> {diag.diagnostico}</p>
                  <p style={{ fontSize: '14px', marginBottom: '4px' }}><strong>Tratamiento:</strong> {diag.tratamiento}</p>
                  {diag.medicamentos && diag.medicamentos !== 'No especificados' && diag.medicamentos !== 'Ninguno' && (
                    <p style={{ fontSize: '14px', marginBottom: '4px' }}><strong>Medicamentos:</strong> {diag.medicamentos}</p>
                  )}
                  {diag.notas && <p style={{ fontSize: '13px', color: '#666' }}><strong>Notas:</strong> {diag.notas}</p>}
                  {diag.proximaRevision && (
                    <p style={{ fontSize: '13px', color: '#EC5B13' }}><strong>📅 Próxima revisión:</strong> {diag.proximaRevision}</p>
                  )}
                  <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}><strong>Veterinario:</strong> {diag.veterinario}</p>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <span style={{ fontSize: '48px' }}>📋</span>
              <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No hay historial médico registrado</p>
              <button onClick={() => navigate(`/veterinario/nuevo-diagnostico/${mascota.id}`)} style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer' }}>+ Crear diagnóstico</button>
            </div>
          )}
        </div>
      )}

      {/* Vacunas */}
      {activeTab === 'vacunas' && (
        <div style={{ background: 'white', borderRadius: '20px', padding: '24px', textAlign: 'center' }}>
          <span style={{ fontSize: '48px' }}>💉</span>
          <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No hay vacunas registradas</p>
        </div>
      )}

      {/* Historial de Citas */}
      {activeTab === 'citas' && (
        <div style={{ background: 'white', borderRadius: '20px', padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Historial de consultas</h3>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <span style={{ fontSize: '48px' }}>📅</span>
            <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>Las citas completadas aparecerán aquí</p>
          </div>
        </div>
      )}
    </>
  )
}

export default PerfilMascotaVet