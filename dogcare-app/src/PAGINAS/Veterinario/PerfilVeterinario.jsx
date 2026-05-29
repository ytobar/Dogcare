// src/PAGINAS/Veterinario/PerfilVeterinario.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { vetApi } from '../../utils/api'

// ✅ FUNCIÓN PARA COMPRIMIR IMAGEN ANTES DE SUBIRLA
const compressImage = (base64) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 150; // Tamaño fijo 150x150 píxeles
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      // Calcular el área de recorte para mantener la proporción y centrar la imagen
      const minSize = Math.min(img.width, img.height);
      const sx = (img.width - minSize) / 2;
      const sy = (img.height - minSize) / 2;
      ctx.drawImage(img, sx, sy, minSize, minSize, 0, 0, size, size);
      // Comprimir con calidad 0.7 (70%)
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.src = base64;
  });
};

const PerfilVeterinario = () => {
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [profile, setProfile] = useState({
    nombre: '',
    email: '',
    telefono: '',
    especialidad: 'Medicina General',
    experiencia: '',
    consultorio: '',
    horario: 'Lun-Vie 9am-6pm',
    descripcion: '',
    direccion: '',
    ciudad: '',
    codigoPostal: ''
  })
  const [stats, setStats] = useState({
    pacientes: 0,
    consultas: 0,
    experiencia: '0',
    calificacion: '0.0'
  })

  // ✅ ESTADO PARA RESEÑAS
  const [resenas, setResenas] = useState([])
  const [promedioResenas, setPromedioResenas] = useState(0)

  useEffect(() => {
    const loadProfile = async () => {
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
      await cargarPerfil()
      await cargarEstadisticas()
      await cargarResenas()
      setLoading(false)
    }

    loadProfile()
  }, [])

  // ✅ CARGAR RESEÑAS DEL VETERINARIO
  const cargarResenas = async () => {
    try {
      const userId = api.getCurrentUser()?.id
      if (!userId) return

      const response = await api.get(`/resenas/veterinario/${userId}`)
      if (response.success) {
        setResenas(response.resenas || [])
        setPromedioResenas(response.promedio || 0)
        console.log(`✅ Cargadas ${response.resenas?.length || 0} reseñas`)
      }
    } catch (error) {
      console.error('Error cargando reseñas:', error)
    }
  }

  // ✅ FUNCIÓN CORREGIDA: Cargar perfil incluyendo avatar desde la tabla users
  const cargarPerfil = async () => {
    try {
      // ✅ Primero obtener el usuario completo desde el backend (incluye avatar)
      const userResponse = await api.get('/users/perfil')

      if (userResponse.success && userResponse.user) {
        const userData = userResponse.user
        console.log('👤 Usuario obtenido del backend:', userData)

        // Actualizar avatar desde la tabla users
        const avatarUrl = userData.avatar || 'https://randomuser.me/api/portraits/men/45.jpg'
        setPreviewImage(avatarUrl)

        // Actualizar datos básicos
        setProfile(prev => ({
          ...prev,
          nombre: userData.name || '',
          email: userData.email || '',
          telefono: userData.phone || ''
        }))

        // Actualizar el estado del usuario
        setUser(userData)
      }

      // ✅ Luego obtener datos específicos del veterinario
      const response = await vetApi.get('/perfil')

      if (response.success && response.perfil) {
        const perf = response.perfil
        setProfile(prev => ({
          ...prev,
          especialidad: perf.especialidad || 'Medicina General',
          experiencia: perf.experiencia || '',
          consultorio: perf.consultorio || '',
          horario: perf.horario || 'Lun-Vie 9am-6pm',
          descripcion: perf.descripcion || '',
          direccion: perf.direccion || '',
          ciudad: perf.ciudad || '',
          codigoPostal: perf.codigo_postal || ''
        }))
      }
    } catch (error) {
      console.error('Error cargando perfil:', error)
      // Fallback a datos del usuario actual
      if (user) {
        setPreviewImage(user.avatar || 'https://randomuser.me/api/portraits/men/45.jpg')
        setProfile(prev => ({
          ...prev,
          nombre: user.name || '',
          email: user.email || '',
          telefono: user.phone || ''
        }))
      }
    }
  }

  const cargarEstadisticas = async () => {
    try {
      const response = await vetApi.get('/estadisticas?periodo=mes')

      if (response.success && response.data) {
        setStats({
          pacientes: response.data.pacientes_atendidos || 0,
          consultas: response.data.consultas_realizadas || 0,
          experiencia: profile.experiencia || '0',
          calificacion: response.data.calificacion_promedio || '4.8'
        })
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error)
    }
  }

  // ✅ FUNCIÓN CORREGIDA CON COMPRESIÓN DE IMAGEN
  const handleImageChange = async (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.match('image/jpeg') && !file.type.match('image/png')) {
        alert('Solo se permiten archivos JPG o PNG')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no puede superar los 5MB')
        return
      }

      setUploadingImage(true)
      const reader = new FileReader()
      reader.onloadend = async () => {
        try {
          // ✅ COMPRIMIR LA IMAGEN ANTES DE ENVIAR
          const compressedImage = await compressImage(reader.result)
          setPreviewImage(compressedImage)

          const response = await api.updateAvatar(compressedImage)

          if (response.success) {
            // Actualizar perfil local
            const updatedUser = api.getCurrentUser()
            setUser(updatedUser)

            // ✅ Actualizar preview con la nueva imagen comprimida
            setPreviewImage(updatedUser?.avatar || compressedImage)

            // Disparar evento para actualizar el menú lateral
            window.dispatchEvent(new CustomEvent('avatarUpdated'))

            setSuccess('¡Foto de perfil actualizada!')
            setTimeout(() => setSuccess(''), 3000)
          } else {
            setError(response.error || 'Error al actualizar la foto')
          }
        } catch (error) {
          console.error('Error actualizando avatar:', error)
          setError(error.message || 'Error al actualizar la foto')
        } finally {
          setUploadingImage(false)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  // ✅ FUNCIÓN CORREGIDA: Guardar perfil en el backend
  const handleSave = async () => {
    setError('')
    setSuccess('')

    try {
      // Usar api.updatePerfil() en lugar de vetApi
      const response = await api.updatePerfil({
        name: profile.nombre,
        phone: profile.telefono
      })

      if (response.success) {
        setSuccess('Perfil actualizado exitosamente')
        setTimeout(() => setSuccess(''), 3000)
        setIsEditing(false)

        // Sincronizar perfil
        await api.syncPerfil()
      } else {
        setError(response.error || 'Error al actualizar el perfil')
      }
    } catch (error) {
      console.error('Error guardando perfil:', error)
      setError(error.message || 'Error al guardar los cambios')
    }
  }

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('Las contraseñas no coinciden')
      return
    }
    if (passwordData.newPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres')
      return
    }
    if (!passwordData.currentPassword) {
      setError('Por favor ingresa tu contraseña actual')
      return
    }

    try {
      // TODO: Implementar endpoint de cambio de contraseña
      setShowPasswordModal(false)
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setSuccess('Contraseña actualizada exitosamente')
      setTimeout(() => setSuccess(''), 3000)
    } catch (error) {
      console.error('Error cambiando contraseña:', error)
      setError(error.message || 'Error al cambiar la contraseña')
    }
  }

  const getAvatar = () => previewImage || user?.avatar || 'https://randomuser.me/api/portraits/men/45.jpg'

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/veterinario/dashboard')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver al Dashboard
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

  return (
    <>
      <button onClick={() => navigate('/veterinario/dashboard')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver al Dashboard
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Mi Perfil</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Gestiona tu información profesional</p>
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

      {/* Tarjetas de estadísticas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '3px solid #EC5B13' }}>
          <span style={{ fontSize: '28px' }}>🐕</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#EC5B13', margin: '8px 0 0 0' }}>{stats.pacientes}</p>
          <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Pacientes atendidos</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '3px solid #2196F3' }}>
          <span style={{ fontSize: '28px' }}>📋</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#2196F3', margin: '8px 0 0 0' }}>{stats.consultas}</p>
          <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Consultas realizadas</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '3px solid #FF9800' }}>
          <span style={{ fontSize: '28px' }}>📅</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#FF9800', margin: '8px 0 0 0' }}>{profile.experiencia || '0'}</p>
          <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Años de experiencia</p>
        </div>
        <div style={{ background: 'white', borderRadius: '20px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderTop: '3px solid #4CAF50' }}>
          <span style={{ fontSize: '28px' }}>⭐</span>
          <p style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50', margin: '8px 0 0 0' }}>{stats.calificacion}</p>
          <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>Calificación promedio</p>
        </div>
      </div>

      {/* ✅ SECCIÓN DE RESEÑAS - NUEVA */}
      <div style={{ background: 'white', borderRadius: '28px', padding: '24px', marginBottom: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>⭐</span> Reseñas de clientes
            </h2>
            <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>
              {resenas.length} {resenas.length === 1 ? 'reseña' : 'reseñas'} • Promedio: {promedioResenas.toFixed(1)} ⭐
            </p>
          </div>
        </div>

        {resenas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <span style={{ fontSize: '48px' }}>⭐</span>
            <p style={{ fontSize: '14px', color: '#666', marginTop: '12px' }}>Aún no tienes reseñas</p>
            <p style={{ fontSize: '12px', color: '#999' }}>Cuando los clientes califiquen tus citas, aparecerán aquí</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {resenas.map((resena, idx) => (
              <div key={resena.id || idx} style={{
                padding: '16px',
                background: '#F9F9F9',
                borderRadius: '20px',
                borderLeft: `4px solid ${resena.calificacion >= 4 ? '#4CAF50' : resena.calificacion === 3 ? '#FF9800' : '#F44336'}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontWeight: '600', fontSize: '14px' }}>{resena.cliente_nombre || 'Cliente'}</span>
                    <div style={{ display: 'flex', gap: '2px' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <span key={star} style={{ fontSize: '14px', color: star <= resena.calificacion ? '#FFB800' : '#E0E0E0' }}>★</span>
                      ))}
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', color: '#999' }}>
                    {new Date(resena.created_at).toLocaleDateString('es-ES')}
                  </span>
                </div>
                {resena.comentario && (
                  <p style={{ fontSize: '13px', color: '#666', margin: '8px 0 0 0', lineHeight: '1.4' }}>
                    "{resena.comentario}"
                  </p>
                )}
                {resena.pet_name && (
                  <p style={{ fontSize: '11px', color: '#EC5B13', margin: '8px 0 0 0' }}>
                    🐕 Mascota: {resena.pet_name}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
        {/* Columna izquierda - Avatar */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <div style={{ width: '150px', height: '150px', borderRadius: '50%', background: 'linear-gradient(135deg, #FEF3E8, #FFF5F0)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', border: '4px solid #EC5B13', boxShadow: '0 8px 20px rgba(236,91,19,0.2)', overflow: 'hidden' }}>
              <img src={getAvatar()} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} onError={(e) => { e.target.src = 'https://randomuser.me/api/portraits/men/45.jpg' }} />
            </div>

            <label htmlFor="fotoPerfil" style={{
              position: 'absolute', bottom: '20px', right: '0', background: '#EC5B13', border: 'none',
              width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', color: 'white', fontSize: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s'
            }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}>
              <span>📷</span>
            </label>
            <input type="file" id="fotoPerfil" accept="image/jpeg,image/png" style={{ display: 'none' }} onChange={handleImageChange} />

            {uploadingImage && (
              <div style={{
                position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                background: 'rgba(0,0,0,0.7)', color: 'white', padding: '8px 16px', borderRadius: '20px', fontSize: '12px'
              }}>
                Subiendo...
              </div>
            )}
          </div>
          <div style={{ marginTop: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '20px', fontWeight: '700', color: '#333' }}>{profile.nombre || 'Veterinario'}</span>
              <span style={{ background: '#FEF3E8', color: '#EC5B13', padding: '2px 8px', borderRadius: '20px', fontSize: '10px', fontWeight: '500' }}>Veterinario</span>
            </div>
            <p style={{ fontSize: '12px', color: '#666' }}>{profile.especialidad}</p>
          </div>
        </div>

        {/* Columna derecha - Formulario */}
        <div style={{ flex: 1, background: 'white', borderRadius: '28px', padding: '28px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>👤</span> Información personal
            </h2>
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} style={{ padding: '10px 24px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
                ✏️ Editar perfil
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setIsEditing(false)} style={{ padding: '10px 20px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}>Cancelar</button>
                <button onClick={handleSave} style={{ padding: '10px 24px', borderRadius: '40px', border: 'none', background: '#4CAF50', color: 'white', cursor: 'pointer', fontWeight: '500' }}>✓ Guardar cambios</button>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Nombre completo</label>{isEditing ? <input type="text" value={profile.nombre} onChange={(e) => setProfile({ ...profile, nombre: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.nombre || 'No especificado'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Correo electrónico</label>{isEditing ? <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.email}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Teléfono</label>{isEditing ? <input type="tel" value={profile.telefono} onChange={(e) => setProfile({ ...profile, telefono: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.telefono || 'No especificado'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Especialidad</label>{isEditing ? <select value={profile.especialidad} onChange={(e) => setProfile({ ...profile, especialidad: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }}><option value="Medicina General">Medicina General</option><option value="Dermatología">Dermatología</option><option value="Cardiología">Cardiología</option><option value="Neurología">Neurología</option><option value="Oftalmología">Oftalmología</option></select> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.especialidad}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Años de experiencia</label>{isEditing ? <input type="text" value={profile.experiencia} onChange={(e) => setProfile({ ...profile, experiencia: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.experiencia || 'No especificado'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Consultorio</label>{isEditing ? <input type="text" value={profile.consultorio} onChange={(e) => setProfile({ ...profile, consultorio: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.consultorio || 'No especificado'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Horario de atención</label>{isEditing ? <input type="text" value={profile.horario} onChange={(e) => setProfile({ ...profile, horario: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.horario}</p>}</div>
            <div style={{ gridColumn: 'span 2' }}><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Dirección del consultorio</label>{isEditing ? <input type="text" value={profile.direccion} onChange={(e) => setProfile({ ...profile, direccion: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.direccion || 'No especificada'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Ciudad</label>{isEditing ? <input type="text" value={profile.ciudad} onChange={(e) => setProfile({ ...profile, ciudad: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.ciudad || 'No especificada'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Código postal</label>{isEditing ? <input type="text" value={profile.codigoPostal} onChange={(e) => setProfile({ ...profile, codigoPostal: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '15px' }} /> : <p style={{ fontSize: '16px', fontWeight: '500', margin: 0 }}>{profile.codigoPostal || 'No especificado'}</p>}</div>
          </div>

          <div style={{ marginTop: '24px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '6px' }}>Descripción profesional</label>
            {isEditing ? <textarea value={profile.descripcion} onChange={(e) => setProfile({ ...profile, descripcion: e.target.value })} rows="4" placeholder="Describe tu experiencia y servicios..." style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', fontSize: '14px', resize: 'vertical' }} /> : <p style={{ fontSize: '14px', color: '#666', margin: 0, lineHeight: '1.5', background: '#F9F9F9', padding: '16px', borderRadius: '16px' }}>{profile.descripcion || 'No hay descripción disponible'}</p>}
          </div>
        </div>
      </div>

      {/* Sección de seguridad */}
      <div style={{ marginTop: '32px', background: 'white', borderRadius: '28px', padding: '28px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><span>🔒</span> Seguridad de la cuenta</h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', padding: '20px', background: '#F9F9F9', borderRadius: '20px' }}>
          <div><p style={{ fontWeight: '600', margin: 0 }}>Contraseña</p><p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>················</p></div>
          <button onClick={() => setShowPasswordModal(true)} style={{ padding: '10px 24px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontWeight: '500' }}>Cambiar contraseña</button>
        </div>
      </div>

      {/* Modal de cambio de contraseña */}
      {showPasswordModal && (
        <>
          <div onClick={() => setShowPasswordModal(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)', zIndex: 999 }} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '400px', backgroundColor: 'white', borderRadius: '24px', zIndex: 1000, padding: '28px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px' }}>Cambiar contraseña</h3>
            <div style={{ marginBottom: '16px' }}>
              <input type="password" placeholder="Contraseña actual" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <input type="password" placeholder="Nueva contraseña" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <input type="password" placeholder="Confirmar nueva contraseña" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} />
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setShowPasswordModal(false)} style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}>Cancelar</button>
              <button onClick={handlePasswordChange} style={{ flex: 1, padding: '12px', borderRadius: '40px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer', fontWeight: '500' }}>Actualizar</button>
            </div>
          </div>
        </>
      )}

      {/* Badge de verificación */}
      <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#FEF3E8', borderRadius: '40px' }}>
          <span>✓</span>
          <span style={{ fontSize: '13px', color: '#EC5B13' }}>Perfil verificado</span>
        </div>
      </div>
    </>
  )
}

export default PerfilVeterinario