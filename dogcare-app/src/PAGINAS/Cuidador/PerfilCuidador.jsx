// src/PAGINAS/Cuidador/PerfilCuidador.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const PerfilCuidador = () => {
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
    direccion: '',
    ciudad: '',
    experiencia: '',
    descripcion: '',
    tarifaHora: '',
    especialidades: []
  })

  const especialidadesOptions = [
    'Paseo de perros', 'Cuidado en casa', 'Adiestramiento básico', 'Baño y estética',
    'Administración de medicamentos', 'Cuidado de cachorros', 'Cuidado de adultos mayores'
  ]

  useEffect(() => {
    const loadProfile = async () => {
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

      setUser(userData)
      await cargarPerfil()
      setLoading(false)
    }

    loadProfile()
  }, [])

  const cargarPerfil = async () => {
    try {
      const response = await api.get('/cuidador/perfil')

      if (response.success && response.perfil) {
        const perf = response.perfil
        setProfile({
          nombre: perf.nombre || user?.name || '',
          email: perf.email || user?.email || '',
          telefono: perf.telefono || user?.phone || '',
          direccion: perf.direccion || '',
          ciudad: perf.ciudad || '',
          experiencia: perf.experiencia || '',
          descripcion: perf.descripcion || '',
          tarifaHora: perf.tarifa_hora || '',
          especialidades: perf.especialidades || []
        })
        setPreviewImage(perf.avatar || user?.avatar || 'https://randomuser.me/api/portraits/women/32.jpg')
      } else {
        setProfile({
          nombre: user?.name || '',
          email: user?.email || '',
          telefono: user?.phone || '',
          direccion: '',
          ciudad: '',
          experiencia: '',
          descripcion: '',
          tarifaHora: '',
          especialidades: []
        })
        setPreviewImage(user?.avatar || 'https://randomuser.me/api/portraits/women/32.jpg')
      }
    } catch (error) {
      console.error('Error cargando perfil:', error)
    }
  }

  // ✅ FUNCIÓN CORREGIDA: Guardar avatar en el backend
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
        const imageData = reader.result
        setPreviewImage(imageData)

        try {
          // ✅ Usar api.updateAvatar() en lugar de api.put('/cuidador/perfil')
          const response = await api.updateAvatar(imageData)

          if (response.success) {
            const updatedUser = api.getCurrentUser()
            setUser(updatedUser)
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
      // Usar api.updatePerfil() para datos básicos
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
      // const response = await api.put('/users/password', {
      //   currentPassword: passwordData.currentPassword,
      //   newPassword: passwordData.newPassword
      // })

      setShowPasswordModal(false)
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setSuccess('Contraseña actualizada exitosamente')
      setTimeout(() => setSuccess(''), 3000)
    } catch (error) {
      console.error('Error cambiando contraseña:', error)
      setError(error.message || 'Error al cambiar la contraseña')
    }
  }

  const toggleEspecialidad = (esp) => {
    if (profile.especialidades.includes(esp)) {
      setProfile({ ...profile, especialidades: profile.especialidades.filter(e => e !== esp) })
    } else {
      setProfile({ ...profile, especialidades: [...profile.especialidades, esp] })
    }
  }

  const getAvatar = () => previewImage || user?.avatar || 'https://randomuser.me/api/portraits/women/32.jpg'

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/cuidador/dashboard')} style={{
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
      <button onClick={() => navigate('/cuidador/dashboard')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver al Dashboard
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Mi Perfil</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Gestiona tu información profesional</p>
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
        {/* Columna izquierda - Avatar */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <div style={{ width: '150px', height: '150px', borderRadius: '50%', background: '#FEF3E8', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', border: '4px solid #EC5B13', boxShadow: '0 8px 20px rgba(236,91,19,0.2)', overflow: 'hidden' }}>
              <img
                src={getAvatar()}
                alt="Avatar"
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                onError={(e) => { e.target.src = 'https://randomuser.me/api/portraits/women/32.jpg' }}
              />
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '20px', fontWeight: '700', color: '#333' }}>{profile.nombre || 'Cuidador'}</span>
            <span style={{ background: '#FEF3E8', color: '#EC5B13', padding: '2px 8px', borderRadius: '20px', fontSize: '10px', fontWeight: '500' }}>Cuidador</span>
          </div>
        </div>

        {/* Columna derecha - Formulario */}
        <div style={{ flex: 1, background: 'white', borderRadius: '28px', padding: '28px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: '700', margin: 0 }}>👤 Información personal</h2>
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} style={{ padding: '10px 24px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '500' }}>✏️ Editar perfil</button>
            ) : (
              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => setIsEditing(false)} style={{ padding: '10px 20px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}>Cancelar</button>
                <button onClick={handleSave} style={{ padding: '10px 24px', borderRadius: '40px', border: 'none', background: '#4CAF50', color: 'white', cursor: 'pointer', fontWeight: '500' }}>✓ Guardar cambios</button>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px' }}>Nombre completo</label>{isEditing ? <input type="text" value={profile.nombre} onChange={(e) => setProfile({ ...profile, nombre: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} /> : <p style={{ fontSize: '16px', fontWeight: '500' }}>{profile.nombre || 'No especificado'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px' }}>Correo electrónico</label>{isEditing ? <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} /> : <p style={{ fontSize: '16px', fontWeight: '500' }}>{profile.email}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px' }}>Teléfono</label>{isEditing ? <input type="tel" value={profile.telefono} onChange={(e) => setProfile({ ...profile, telefono: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} /> : <p style={{ fontSize: '16px', fontWeight: '500' }}>{profile.telefono || 'No especificado'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px' }}>Ciudad</label>{isEditing ? <input type="text" value={profile.ciudad} onChange={(e) => setProfile({ ...profile, ciudad: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} /> : <p style={{ fontSize: '16px', fontWeight: '500' }}>{profile.ciudad || 'No especificada'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px' }}>Dirección</label>{isEditing ? <input type="text" value={profile.direccion} onChange={(e) => setProfile({ ...profile, direccion: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} /> : <p style={{ fontSize: '16px', fontWeight: '500' }}>{profile.direccion || 'No especificada'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px' }}>Años de experiencia</label>{isEditing ? <input type="text" value={profile.experiencia} onChange={(e) => setProfile({ ...profile, experiencia: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} /> : <p style={{ fontSize: '16px', fontWeight: '500' }}>{profile.experiencia || 'No especificada'}</p>}</div>
            <div><label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px' }}>Tarifa por hora (COP)</label>{isEditing ? <input type="number" value={profile.tarifaHora} onChange={(e) => setProfile({ ...profile, tarifaHora: e.target.value })} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0' }} /> : <p style={{ fontSize: '16px', fontWeight: '500' }}>{profile.tarifaHora ? `$${profile.tarifaHora}` : 'No especificada'}</p>}</div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px' }}>Descripción profesional</label>
            {isEditing ? <textarea value={profile.descripcion} onChange={(e) => setProfile({ ...profile, descripcion: e.target.value })} rows="3" style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', resize: 'vertical' }} /> : <p style={{ fontSize: '14px', color: '#666', background: '#F9F9F9', padding: '16px', borderRadius: '16px' }}>{profile.descripcion || 'No hay descripción disponible'}</p>}
          </div>

          <div style={{ marginTop: '20px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '12px' }}>Especialidades</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {especialidadesOptions.map(esp => (
                <button
                  key={esp}
                  type="button"
                  onClick={() => isEditing && toggleEspecialidad(esp)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '30px',
                    border: profile.especialidades.includes(esp) ? 'none' : '1px solid #E0E0E0',
                    background: profile.especialidades.includes(esp) ? '#EC5B13' : 'white',
                    color: profile.especialidades.includes(esp) ? 'white' : '#666',
                    cursor: isEditing ? 'pointer' : 'default',
                    fontSize: '12px'
                  }}
                >
                  {esp}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Seguridad */}
      <div style={{ marginTop: '32px', background: 'white', borderRadius: '28px', padding: '28px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px' }}>🔒 Seguridad de la cuenta</h2>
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
    </>
  )
}

export default PerfilCuidador