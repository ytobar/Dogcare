// src/PAGINAS/Cliente/AgendarCita.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'
import api from '../../utils/api'

const AgendarCita = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [user, setUser] = useState(null)
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    tipo: '',
    mascota: '',
    mascotaNombre: '',
    mascotaFoto: '',
    profesional: '',
    profesionalNombre: '',
    profesionalPrecio: '',
    profesionalAvatar: '',
    profesionalEmail: '',
    profesionalTipo: '',
    servicioCuidador: '',
    servicioCuidadorId: '',
    servicioCuidadorNombre: '',
    servicioCuidadorDuracion: '',
    servicioCuidadorPrecio: '',
    fecha: '',
    hora: '',
    notas: '',
    sintomas: ''
  })
  const [mascotas, setMascotas] = useState([])
  const [veterinarios, setVeterinarios] = useState([])
  const [cuidadores, setCuidadores] = useState([])
  const [serviciosCuidador, setServiciosCuidador] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loadingServicios, setLoadingServicios] = useState(false)

  const [disponibilidadCuidador, setDisponibilidadCuidador] = useState(null)
  const [loadingDisponibilidad, setLoadingDisponibilidad] = useState(false)
  const [horariosDisponibles, setHorariosDisponibles] = useState(['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'])

  const reprogramarId = searchParams.get('reprogramar')

  const tiposServicioCuidador = {
    paseo: { icono: '🚶', nombre: 'Paseo', descripcion: 'Paseo con tu mascota', duracion: '30-60 min' },
    hospedaje: { icono: '🏠', nombre: 'Hospedaje', descripcion: 'Tu mascota se queda en casa del cuidador', duracion: 'Por día' },
    domicilio: { icono: '🏡', nombre: 'Cuidado a domicilio', descripcion: 'El cuidador va a tu casa', duracion: 'Por hora' },
    visitas: { icono: '👋', nombre: 'Visitas programadas', descripcion: 'Visitas cortas para alimentar/jugar', duracion: '20-30 min' },
    entrenamiento: { icono: '🎓', nombre: 'Entrenamiento', descripcion: 'Sesiones de entrenamiento básico', duracion: '45-60 min' }
  }

  useEffect(() => {
    const loadData = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }
      setUser(userData)

      await Promise.all([
        loadMascotas(),
        loadProfesionales()
      ])
    }

    loadData()
  }, [])

  const loadMascotas = async () => {
    try {
      const response = await api.get('/pets')

      if (response.success && response.pets) {
        const petsFormatted = response.pets.map(pet => ({
          id: pet.id,
          nombre: pet.name,
          raza: pet.breed || 'No especificada',
          edad: calcularEdadDesdeFecha(pet.birth_date),
          foto: pet.photo || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop',
          peso: pet.weight,
          color: pet.color || 'No especificado',
          fechaNacimiento: pet.birth_date
        }))
        setMascotas(petsFormatted)
      }
    } catch (error) {
      console.error('Error cargando mascotas:', error)
    }
  }

  const cargarServiciosCuidador = async (cuidadorId) => {
    setLoadingServicios(true)
    try {
      const response = await api.get(`/cuidadores/${cuidadorId}/servicios`)
      if (response.success && response.servicios && response.servicios.length > 0) {
        setServiciosCuidador(response.servicios)
      } else {
        setServiciosCuidador([
          { id: 1, tipo_servicio: 'paseo', titulo: 'Paseo de 30 min', descripcion: 'Paseo por el parque', duracion_minutos: 30, precio_por_hora: 25000 },
          { id: 2, tipo_servicio: 'paseo', titulo: 'Paseo de 60 min', descripcion: 'Paseo extendido', duracion_minutos: 60, precio_por_hora: 35000 },
          { id: 3, tipo_servicio: 'domicilio', titulo: 'Cuidado en casa', descripcion: 'Cuidado de tu mascota en tu domicilio', duracion_minutos: 240, precio_por_hora: 45000 },
          { id: 4, tipo_servicio: 'baño', titulo: 'Baño y estética', descripcion: 'Baño completo, corte de uñas y limpieza', duracion_minutos: 60, precio_por_hora: 50000 },
          { id: 5, tipo_servicio: 'entrenamiento', titulo: 'Adiestramiento básico', descripcion: 'Entrenamiento en obediencia básica', duracion_minutos: 60, precio_por_hora: 60000 }
        ])
      }
    } catch (error) {
      console.error('Error cargando servicios:', error)
      setServiciosCuidador([
        { id: 1, tipo_servicio: 'paseo', titulo: 'Paseo de 30 min', descripcion: 'Paseo por el parque', duracion_minutos: 30, precio_por_hora: 25000 },
        { id: 2, tipo_servicio: 'paseo', titulo: 'Paseo de 60 min', descripcion: 'Paseo extendido', duracion_minutos: 60, precio_por_hora: 35000 },
        { id: 3, tipo_servicio: 'domicilio', titulo: 'Cuidado en casa', descripcion: 'Cuidado de tu mascota en tu domicilio', duracion_minutos: 240, precio_por_hora: 45000 },
        { id: 4, tipo_servicio: 'baño', titulo: 'Baño y estética', descripcion: 'Baño completo, corte de uñas y limpieza', duracion_minutos: 60, precio_por_hora: 50000 },
        { id: 5, tipo_servicio: 'entrenamiento', titulo: 'Adiestramiento básico', descripcion: 'Entrenamiento en obediencia básica', duracion_minutos: 60, precio_por_hora: 60000 }
      ])
    } finally {
      setLoadingServicios(false)
    }
  }

  const cargarDisponibilidadCuidador = async (cuidadorId) => {
    setLoadingDisponibilidad(true)
    try {
      const response = await api.get(`/cuidadores/${cuidadorId}/disponibilidad`)
      if (response.success && response.disponibilidad) {
        setDisponibilidadCuidador(response.disponibilidad)
      }
    } catch (error) {
      console.error('Error cargando disponibilidad:', error)
    } finally {
      setLoadingDisponibilidad(false)
    }
  }

  const actualizarHorariosDisponibles = (fecha, disponibilidad) => {
    if (!fecha || !disponibilidad || formData.tipo !== 'cuidador') {
      setHorariosDisponibles(['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'])
      return
    }

    const diasSemana = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']
    const fechaObj = new Date(fecha)
    const nombreDia = diasSemana[fechaObj.getDay()]

    const horariosDia = disponibilidad[nombreDia] || []

    if (horariosDia.length > 0) {
      setHorariosDisponibles(horariosDia)
    } else {
      setHorariosDisponibles([])
    }
  }

  const loadProfesionales = async () => {
    try {
      console.log('🔄 Cargando profesionales...')

      const veterinariosResponse = await api.get('/users/veterinarios')
      if (veterinariosResponse.success && veterinariosResponse.veterinarios) {
        const veterinariosList = veterinariosResponse.veterinarios.map(vet => ({
          id: vet.id,
          nombre: vet.name,
          email: vet.email,
          especialidad: vet.especialidad || 'Medicina General',
          tipo: 'veterinario',
          avatar: null,
          precio: 45000,
          rating: vet.calificacion || 4.8,
          experiencia: vet.experiencia || '8 años'
        }))
        setVeterinarios(veterinariosList)
      }

      const cuidadoresResponse = await api.get('/users/cuidadores')
      if (cuidadoresResponse.success && cuidadoresResponse.cuidadores) {
        const cuidadoresList = cuidadoresResponse.cuidadores.map(cuidador => ({
          id: cuidador.id,
          nombre: cuidador.name,
          email: cuidador.email,
          especialidad: 'Cuidado de mascotas',
          tipo: 'cuidador',
          avatar: null,
          precio: 35000,
          rating: 4.7,
          experiencia: '3 años'
        }))
        setCuidadores(cuidadoresList)
      } else {
        setCuidadores([{
          id: 4,
          nombre: 'Anderson Acosta',
          email: 'anderson@dogcare.com',
          especialidad: 'Cuidado de mascotas',
          tipo: 'cuidador',
          avatar: null,
          precio: 35000,
          rating: 4.7,
          experiencia: '3 años'
        }])
      }

    } catch (error) {
      console.error('❌ Error cargando profesionales:', error)
      setVeterinarios([{
        id: 2,
        nombre: 'Yerson Tobar',
        email: 'yerson@dogcare.com',
        especialidad: 'Medicina General',
        tipo: 'veterinario',
        avatar: null,
        precio: 45000,
        rating: 4.8,
        experiencia: '8 años'
      }])
      setCuidadores([{
        id: 4,
        nombre: 'Anderson Acosta',
        email: 'anderson@dogcare.com',
        especialidad: 'Cuidado de mascotas',
        tipo: 'cuidador',
        avatar: null,
        precio: 35000,
        rating: 4.7,
        experiencia: '3 años'
      }])
    } finally {
      setLoading(false)
    }
  }

  const calcularEdadDesdeFecha = (fechaNacimiento) => {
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

  const handleNext = () => {
    console.log('➡️ handleNext - Paso actual:', step)

    if (step === 1 && !formData.tipo) {
      alert('Por favor selecciona un tipo de servicio')
      return
    }
    if (step === 2 && !formData.mascota) {
      alert('Por favor selecciona una mascota')
      return
    }
    if (step === 3 && !formData.profesional) {
      alert('Por favor selecciona un profesional')
      return
    }
    if (step === 4 && formData.tipo === 'cuidador' && !formData.servicioCuidador) {
      alert('Por favor selecciona el tipo de servicio que necesitas')
      return
    }
    if (step === 4 && formData.tipo === 'veterinario' && !formData.sintomas.trim()) {
      alert('Por favor describe los síntomas o motivo de la consulta')
      return
    }
    if (step === 5 && (!formData.fecha || !formData.hora)) {
      alert('Por favor selecciona fecha y hora')
      return
    }

    setStep(step + 1)
  }

  const handleBack = () => {
    setStep(step - 1)
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setError('')

    try {
      if (!user || !user.id) {
        setError('No se pudo identificar al usuario. Por favor, inicia sesión nuevamente.')
        setSubmitting(false)
        return
      }

      if (!formData.fecha) {
        setError('Por favor selecciona una fecha')
        setSubmitting(false)
        return
      }

      if (!formData.hora) {
        setError('Por favor selecciona una hora')
        setSubmitting(false)
        return
      }

      const fechaHoraLocal = `${formData.fecha} ${formData.hora}:00`
      console.log('📅 Fecha y hora formateada:', fechaHoraLocal)

      let serviceTypeFinal = ''
      if (formData.tipo === 'veterinario') {
        serviceTypeFinal = 'veterinaria'
      } else if (formData.tipo === 'cuidador') {
        serviceTypeFinal = 'cuidado'
      }

      let precioFinal = formData.profesionalPrecio
      if (formData.tipo === 'cuidador' && formData.servicioCuidadorPrecio) {
        precioFinal = formData.servicioCuidadorPrecio
      }

      let notasFinal = formData.notas
      if (formData.tipo === 'veterinario' && formData.sintomas) {
        notasFinal = `🩺 SÍNTOMAS: ${formData.sintomas}\n\n📝 NOTAS ADICIONALES: ${formData.notas || 'Ninguna'}`
      }

      const appointmentData = {
        user_id: user.id,
        pet_id: parseInt(formData.mascota),
        service_type: serviceTypeFinal,
        appointment_date: fechaHoraLocal,
        notes: notasFinal,
        veterinario_id: formData.profesional,
        status: 'pendiente',
        servicio_cuidador_id: formData.servicioCuidadorId || null,
        precio: precioFinal
      }

      console.log('📝 Datos completos de la cita:', appointmentData)

      let response

      if (reprogramarId) {
        await api.put(`/appointments/${reprogramarId}/cancel`, { status: 'cancelada' })
        response = await api.post('/appointments', appointmentData)
      } else {
        response = await api.post('/appointments', appointmentData)
      }

      if (response.success) {
        alert('¡Cita agendada exitosamente!')
        navigate('/cliente/mis-citas')
      } else {
        setError(response.error || 'Error al agendar la cita')
      }
    } catch (error) {
      console.error('❌ Error agendando cita:', error)
      setError(error.response?.data?.error || error.message || 'Error al agendar la cita')
    } finally {
      setSubmitting(false)
    }
  }

  const getStepTitle = () => {
    switch (step) {
      case 1: return '¿Qué necesitas?'
      case 2: return '¿Para quién es?'
      case 3: return 'Elige profesional'
      case 4: return formData.tipo === 'cuidador' ? '¿Qué servicio necesitas?' : 'Motivo de la consulta'
      case 5: return 'Fecha y hora'
      case 6: return 'Confirmar cita'
      default: return ''
    }
  }

  // ✅ AHORA AMBOS (veterinario y cuidador) tienen 6 pasos
  const isLastStep = () => {
    return step === 6
  }

  const getMaxStep = () => {
    return 6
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
        <p style={{ color: '#666' }}>Cargando datos...</p>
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
      <button onClick={() => navigate('/cliente/mis-citas')} style={{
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
        <span>←</span> Volver a Mis Citas
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>
          {reprogramarId ? 'Reprogramar cita' : 'Agendar nueva cita'}
        </h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Completa los siguientes pasos para agendar una cita</p>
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
          ⚠️ {error}
        </div>
      )}

      {/* Barra de progreso - SIEMPRE 6 PASOS */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '600px', margin: '0 auto' }}>
          {[1, 2, 3, 4, 5, 6].map((num) => {
            return (
              <div key={num} style={{ textAlign: 'center', flex: 1 }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: step >= num ? '#EC5B13' : '#F5F5F5',
                  border: step >= num ? 'none' : '1px solid #E0E0E0',
                  color: step >= num ? '#FFFFFF' : '#999999',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  fontWeight: 'bold'
                }}>{num}</div>
                <div style={{ fontSize: '10px', color: step >= num ? '#EC5B13' : '#999999', marginTop: '6px', fontWeight: step >= num ? '500' : 'normal' }}>
                  {num === 1 ? 'Servicio' : num === 2 ? 'Mascota' : num === 3 ? 'Profesional' : num === 4 ? (formData.tipo === 'cuidador' ? 'Servicio' : 'Síntomas') : num === 5 ? 'Fecha' : 'Confirmar'}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '28px', padding: '32px', boxShadow: '0 8px 24px rgba(0,0,0,0.08)', maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#EC5B13', marginBottom: '24px', borderLeft: '4px solid #EC5B13', paddingLeft: '16px' }}>
          {getStepTitle()}
        </h2>

        {/* PASO 1: TIPO DE SERVICIO */}
        {step === 1 && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
              <div onClick={() => {
                setFormData({ ...formData, tipo: 'veterinario' })
                setDisponibilidadCuidador(null)
                setHorariosDisponibles(['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'])
              }} style={{
                padding: '24px',
                borderRadius: '24px',
                border: formData.tipo === 'veterinario' ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                backgroundColor: formData.tipo === 'veterinario' ? '#FEF3E8' : '#FFFFFF',
                cursor: 'pointer',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '48px', display: 'block' }}>🩺</span>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginTop: '8px', color: '#333333' }}>Consulta veterinaria</h3>
                <p style={{ fontSize: '12px', color: '#666666', marginTop: '6px' }}>Revisión, vacunas, diagnósticos</p>
              </div>

              <div onClick={() => {
                setFormData({ ...formData, tipo: 'cuidador' })
                setDisponibilidadCuidador(null)
                setHorariosDisponibles(['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'])
              }} style={{
                padding: '24px',
                borderRadius: '24px',
                border: formData.tipo === 'cuidador' ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                backgroundColor: formData.tipo === 'cuidador' ? '#FEF3E8' : '#FFFFFF',
                cursor: 'pointer',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '48px', display: 'block' }}>🧹</span>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginTop: '8px', color: '#333333' }}>Servicio de cuidado</h3>
                <p style={{ fontSize: '12px', color: '#666666', marginTop: '6px' }}>Paseos, cuidado en casa, baño</p>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={handleNext} disabled={!formData.tipo} style={{
                padding: '12px 32px',
                borderRadius: '40px',
                border: 'none',
                backgroundColor: formData.tipo ? '#EC5B13' : '#E0E0E0',
                color: '#FFFFFF',
                cursor: formData.tipo ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600'
              }}>Continuar →</button>
            </div>
          </div>
        )}

        {/* PASO 2: MASCOTA */}
        {step === 2 && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '20px', marginBottom: '32px' }}>
              {mascotas.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', gridColumn: 'span 2' }}>
                  <span style={{ fontSize: '48px' }}>🐕</span>
                  <p style={{ fontSize: '14px', color: '#666', marginTop: '12px' }}>No tienes mascotas registradas</p>
                  <Link to="/cliente/registrar-mascota" style={{ display: 'inline-block', marginTop: '12px', color: '#EC5B13', textDecoration: 'none' }}>Registrar una mascota →</Link>
                </div>
              ) : (
                mascotas.map(mascota => (
                  <div key={mascota.id} onClick={() => setFormData({ ...formData, mascota: mascota.id, mascotaNombre: mascota.nombre, mascotaFoto: mascota.foto })} style={{
                    padding: '20px',
                    borderRadius: '24px',
                    border: formData.mascota === mascota.id ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                    backgroundColor: formData.mascota === mascota.id ? '#FEF3E8' : '#FFFFFF',
                    cursor: 'pointer',
                    textAlign: 'center'
                  }}>
                    <img src={mascota.foto} alt={mascota.nombre} style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto', border: '2px solid #EC5B13' }} />
                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginTop: '12px' }}>{mascota.nombre}</h3>
                    <p style={{ fontSize: '12px', color: '#666666' }}>{mascota.raza}</p>
                    <p style={{ fontSize: '11px', color: '#EC5B13', marginTop: '4px' }}>{mascota.edad}</p>
                  </div>
                ))
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={handleNext} disabled={!formData.mascota} style={{
                padding: '12px 32px',
                borderRadius: '40px',
                border: 'none',
                backgroundColor: formData.mascota ? '#EC5B13' : '#E0E0E0',
                color: '#FFFFFF',
                cursor: formData.mascota ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600'
              }}>Continuar →</button>
            </div>
          </div>
        )}

        {/* PASO 3: PROFESIONAL */}
        {step === 3 && (
          <div>
            <div style={{ marginBottom: '32px' }}>
              {formData.tipo === 'veterinario' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>👨‍⚕️ Veterinarios disponibles</h3>
                  {veterinarios.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}><p>No hay veterinarios disponibles</p></div>
                  ) : (
                    veterinarios.map(prof => (
                      <div key={prof.id} onClick={() => {
                        setFormData({
                          ...formData,
                          profesional: prof.id,
                          profesionalNombre: prof.nombre,
                          profesionalPrecio: prof.precio,
                          profesionalAvatar: null,
                          profesionalEmail: prof.email,
                          profesionalTipo: 'veterinario'
                        })
                        setDisponibilidadCuidador(null)
                        setHorariosDisponibles(['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'])
                      }} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '20px',
                        padding: '20px',
                        borderRadius: '20px',
                        border: formData.profesional === prof.id ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                        backgroundColor: formData.profesional === prof.id ? '#FEF3E8' : '#FFFFFF',
                        cursor: 'pointer'
                      }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#FEF3E8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px' }}>🩺</div>
                        <div style={{ flex: 1 }}>
                          <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>{prof.nombre}</h3>
                          <p style={{ fontSize: '13px', color: '#666666', margin: '4px 0 0 0' }}>{prof.especialidad}</p>
                          <p style={{ fontSize: '12px', color: '#999', margin: '2px 0 0 0' }}>{prof.email}</p>
                          <span style={{ fontSize: '12px', color: '#FFB800' }}>⭐ {prof.rating}</span>
                        </div>
                        <div style={{ fontSize: '20px', fontWeight: '600', color: '#EC5B13' }}>${prof.precio.toLocaleString()}</div>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>🧹 Cuidadores disponibles</h3>
                  {cuidadores.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}><p>No hay cuidadores disponibles</p></div>
                  ) : (
                    cuidadores.map(prof => (
                      <div key={prof.id} onClick={() => {
                        setFormData({
                          ...formData,
                          profesional: prof.id,
                          profesionalNombre: prof.nombre,
                          profesionalPrecio: prof.precio,
                          profesionalAvatar: null,
                          profesionalEmail: prof.email,
                          profesionalTipo: 'cuidador',
                          servicioCuidador: '',
                          servicioCuidadorId: '',
                          servicioCuidadorNombre: '',
                          servicioCuidadorPrecio: ''
                        })
                        cargarServiciosCuidador(prof.id)
                        cargarDisponibilidadCuidador(prof.id)
                      }} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '20px',
                        padding: '20px',
                        borderRadius: '20px',
                        border: formData.profesional === prof.id ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                        backgroundColor: formData.profesional === prof.id ? '#FEF3E8' : '#FFFFFF',
                        cursor: 'pointer'
                      }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#FEF3E8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px' }}>🧹</div>
                        <div style={{ flex: 1 }}>
                          <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>{prof.nombre}</h3>
                          <p style={{ fontSize: '13px', color: '#666666', margin: '4px 0 0 0' }}>{prof.especialidad}</p>
                          <p style={{ fontSize: '12px', color: '#999', margin: '2px 0 0 0' }}>{prof.email}</p>
                          <span style={{ fontSize: '12px', color: '#FFB800' }}>⭐ {prof.rating}</span>
                        </div>
                        <div style={{ fontSize: '20px', fontWeight: '600', color: '#EC5B13' }}>${prof.precio.toLocaleString()}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={handleNext} disabled={!formData.profesional} style={{
                padding: '12px 32px',
                borderRadius: '40px',
                border: 'none',
                backgroundColor: formData.profesional ? '#EC5B13' : '#E0E0E0',
                color: '#FFFFFF',
                cursor: formData.profesional ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600'
              }}>Continuar →</button>
            </div>
          </div>
        )}

        {/* PASO 4: Para cuidador - Seleccionar servicio */}
        {step === 4 && formData.tipo === 'cuidador' && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>
              🐕 ¿Qué tipo de cuidado necesitas para {formData.mascotaNombre || 'tu mascota'}?
            </h3>
            {loadingServicios ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>Cargando servicios disponibles...</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                {serviciosCuidador.map(servicio => {
                  const tipoInfo = tiposServicioCuidador[servicio.tipo_servicio] || { icono: '🐕', nombre: servicio.titulo, descripcion: servicio.descripcion }
                  return (
                    <div key={servicio.id} onClick={() => {
                      setFormData({
                        ...formData,
                        servicioCuidador: servicio.tipo_servicio,
                        servicioCuidadorId: servicio.id,
                        servicioCuidadorNombre: servicio.titulo,
                        servicioCuidadorDuracion: servicio.duracion_minutos,
                        servicioCuidadorPrecio: servicio.precio_por_hora || servicio.precio_por_dia || formData.profesionalPrecio
                      })
                    }} style={{
                      padding: '20px',
                      borderRadius: '20px',
                      border: formData.servicioCuidador === servicio.tipo_servicio ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                      backgroundColor: formData.servicioCuidador === servicio.tipo_servicio ? '#FEF3E8' : '#FFFFFF',
                      cursor: 'pointer',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '48px', marginBottom: '12px' }}>{tipoInfo.icono}</div>
                      <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>{servicio.titulo || tipoInfo.nombre}</h3>
                      <p style={{ fontSize: '12px', color: '#666666', marginTop: '8px' }}>{servicio.descripcion || tipoInfo.descripcion}</p>
                      {servicio.duracion_minutos && <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>⏱️ Duración: {servicio.duracion_minutos} minutos</p>}
                      <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#EC5B13', marginTop: '12px' }}>${(servicio.precio_por_hora || servicio.precio_por_dia || 15000).toLocaleString()}{servicio.precio_por_hora ? '/hora' : servicio.precio_por_dia ? '/día' : ''}</p>
                    </div>
                  )
                })}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={handleNext} disabled={!formData.servicioCuidador} style={{
                padding: '12px 32px',
                borderRadius: '40px',
                border: 'none',
                backgroundColor: formData.servicioCuidador ? '#EC5B13' : '#E0E0E0',
                color: '#FFFFFF',
                cursor: formData.servicioCuidador ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600'
              }}>Continuar →</button>
            </div>
          </div>
        )}

        {/* PASO 4: Para veterinario - Campo de síntomas */}
        {step === 4 && formData.tipo === 'veterinario' && (
          <div>
            <div style={{ marginBottom: '28px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333333' }}>🩺 Motivo de la consulta / Síntomas</label>
              <textarea rows="4" value={formData.sintomas} onChange={(e) => setFormData({ ...formData, sintomas: e.target.value })}
                placeholder="Ej: El perro tiene fiebre, no quiere comer, vomita, está decaído, tiene heridas, etc."
                style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit', backgroundColor: '#FFFFFF' }} />
              <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Describe los síntomas o el motivo de la consulta para que el veterinario pueda prepararse mejor.</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={handleNext} disabled={!formData.sintomas.trim()} style={{
                padding: '12px 32px',
                borderRadius: '40px',
                border: 'none',
                backgroundColor: formData.sintomas.trim() ? '#EC5B13' : '#E0E0E0',
                color: '#FFFFFF',
                cursor: formData.sintomas.trim() ? 'pointer' : 'not-allowed',
                fontSize: '15px',
                fontWeight: '600'
              }}>Continuar →</button>
            </div>
          </div>
        )}

        {/* PASO 5: Fecha y hora - SOLO FECHA Y HORA (para ambos) */}
        {step === 5 && (
          <div>
            <div style={{ marginBottom: '28px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#333333' }}>📅 Fecha</label>
              <input type="date" value={formData.fecha} onChange={(e) => {
                const nuevaFecha = e.target.value
                setFormData({ ...formData, fecha: nuevaFecha, hora: '' })
                if (formData.tipo === 'cuidador' && disponibilidadCuidador) {
                  actualizarHorariosDisponibles(nuevaFecha, disponibilidadCuidador)
                }
              }} min={new Date().toISOString().split('T')[0]} style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '1px solid #E0E0E0', fontSize: '16px', backgroundColor: '#FFFFFF' }} />
            </div>
            <div style={{ marginBottom: '32px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '12px', color: '#333333' }}>
                ⏰ Horarios disponibles
                {formData.tipo === 'cuidador' && disponibilidadCuidador && <span style={{ fontSize: '12px', color: '#4CAF50', marginLeft: '8px' }}>(Según disponibilidad del cuidador)</span>}
              </label>
              {loadingDisponibilidad && formData.tipo === 'cuidador' ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>Cargando horarios...</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                  {horariosDisponibles.map(hora => (
                    <button key={hora} onClick={() => setFormData({ ...formData, hora })} style={{
                      padding: '12px', borderRadius: '40px', border: formData.hora === hora ? '2px solid #EC5B13' : '1px solid #E0E0E0',
                      backgroundColor: formData.hora === hora ? '#FEF3E8' : '#FFFFFF', cursor: 'pointer', fontSize: '14px',
                      fontWeight: formData.hora === hora ? '600' : '400', color: formData.hora === hora ? '#EC5B13' : '#666666'
                    }}>{hora}</button>
                  ))}
                </div>
              )}
              {formData.tipo === 'cuidador' && disponibilidadCuidador && horariosDisponibles.length === 0 && !loadingDisponibilidad && (
                <p style={{ textAlign: 'center', color: '#F44336', marginTop: '12px' }}>⚠️ El cuidador no tiene horarios disponibles para este día</p>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={handleNext} disabled={!formData.fecha || !formData.hora} style={{
                padding: '12px 32px', borderRadius: '40px', border: 'none',
                backgroundColor: (formData.fecha && formData.hora) ? '#EC5B13' : '#E0E0E0',
                color: '#FFFFFF', cursor: (formData.fecha && formData.hora) ? 'pointer' : 'not-allowed',
                fontSize: '15px', fontWeight: '600'
              }}>Continuar →</button>
            </div>
          </div>
        )}

        {/* PASO 6: Confirmación - RESUMEN COMPLETO (para ambos) */}
        {step === 6 && (
          <div>
            <div style={{ backgroundColor: '#FEF3E8', borderRadius: '20px', padding: '24px', marginBottom: '24px' }}>
              {/* Mascota */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', border: '2px solid #EC5B13' }}>
                  <img src={formData.mascotaFoto || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=100&h=100&fit=crop'} alt="Mascota" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#333333' }}>{formData.mascotaNombre || 'Mascota'}</h3>
                  <p style={{ fontSize: '13px', color: '#666666' }}>Servicio: {formData.tipo === 'veterinario' ? 'Consulta veterinaria' : formData.servicioCuidadorNombre || 'Servicio de cuidado'}</p>
                </div>
              </div>

              {/* Profesional */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#FEF3E8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', border: '2px solid #EC5B13' }}>
                  {formData.profesionalTipo === 'veterinario' ? '🩺' : '🧹'}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#333333' }}>{formData.profesionalNombre}</h3>
                  <p style={{ fontSize: '13px', color: '#666666' }}>{formData.profesionalTipo === 'veterinario' ? '👨‍⚕️ Veterinario' : '🧹 Cuidador'}</p>
                  {formData.servicioCuidadorDuracion && <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>⏱️ Duración: {formData.servicioCuidadorDuracion} minutos</p>}
                </div>
              </div>

              {/* Síntomas (solo veterinario) */}
              {formData.tipo === 'veterinario' && formData.sintomas && (
                <div style={{ marginBottom: '16px', padding: '12px', background: '#FFF3E0', borderRadius: '12px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#EC5B13' }}>🩺 Motivo / Síntomas</span>
                  <p style={{ fontSize: '13px', color: '#333', margin: '4px 0 0 0' }}>{formData.sintomas}</p>
                </div>
              )}

              {/* Precio, Fecha, Hora */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div><span style={{ fontSize: '12px', color: '#666666' }}>Precio</span><p style={{ fontWeight: '500', color: '#EC5B13', margin: '4px 0 0 0' }}>${(formData.servicioCuidadorPrecio || formData.profesionalPrecio).toLocaleString()}{formData.servicioCuidadorPrecio && formData.servicioCuidadorPrecio < 50000 ? '/hora' : ''}</p></div>
                <div><span style={{ fontSize: '12px', color: '#666666' }}>Fecha</span><p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{formData.fecha || 'No seleccionada'}</p></div>
                <div><span style={{ fontSize: '12px', color: '#666666' }}>Hora</span><p style={{ fontWeight: '500', margin: '4px 0 0 0' }}>{formData.hora || 'No seleccionada'}</p></div>
              </div>
            </div>

            {/* Notas adicionales */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>📝 Notas adicionales</label>
              <textarea rows="3" value={formData.notas} onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                placeholder="Ej: El perro es nervioso, alergias, horario flexible..."
                style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' }} />
            </div>

            {/* Botones */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
              <button onClick={handleBack} style={{ padding: '12px 28px', borderRadius: '40px', border: '1px solid #E0E0E0', backgroundColor: 'transparent', color: '#666666', cursor: 'pointer', fontSize: '15px', fontWeight: '500' }}>← Atrás</button>
              <button onClick={handleSubmit} disabled={submitting} style={{ padding: '12px 32px', borderRadius: '40px', border: 'none', backgroundColor: '#EC5B13', color: '#FFFFFF', cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '15px', fontWeight: '600', opacity: submitting ? 0.7 : 1 }}>{submitting ? 'Agendando...' : 'Confirmar cita'}</button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default AgendarCita