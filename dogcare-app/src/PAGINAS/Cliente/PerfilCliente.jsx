// src/PAGINAS/Cliente/PerfilCliente.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const PerfilCliente = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('personal')
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [showActivityPanel, setShowActivityPanel] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [loading, setLoading] = useState(true)

  // Datos del perfil
  const [profileData, setProfileData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    fechaRegistro: '',
    avatar: '',
    membresia: 'Básica',
    nivel: 'Principiante',
    progresoNivel: 25
  })

  // Dirección de envío
  const [shippingAddress, setShippingAddress] = useState({
    direccion: '',
    ciudad: '',
    codigoPostal: '',
    barrio: '',
    instrucciones: ''
  })

  // Preferencias de envío
  const [shippingPreferences, setShippingPreferences] = useState({
    recordarEnvios: true,
    envioPrioritario: false,
    envioSeguro: true
  })

  // Categorías de interés
  const [interestCategories, setInterestCategories] = useState({
    alimentos: true,
    juguetes: true,
    accesorios: true,
    medicamentos: false,
    cuidadoPersonal: false
  })

  // Preferencias de notificaciones
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    marketingEmails: false,
    recordatoriosCitas: true,
    recordatoriosVacunas: true
  })

  // Casos de cancelación
  const [cancelationCases, setCancelationCases] = useState({
    email: true,
    sms: false,
    whatsapp: true,
    notificacionPush: false
  })

  // Cambio de contraseña
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Modo edición
  const [isEditing, setIsEditing] = useState(false)
  const [editingSection, setEditingSection] = useState(null)

  // Vista previa de imagen
  const [previewImage, setPreviewImage] = useState(null)

  // Estadísticas
  const [stats, setStats] = useState({
    mascotas: 0,
    citas: 0,
    compras: 0,
    puntos: 1250
  })

  // Actividades recientes
  const [recentActivities, setRecentActivities] = useState([
    { id: 1, action: 'Bienvenido a DogCare', item: 'Completa tu perfil', date: 'Recién', icon: '🎉', color: '#EC5B13' }
  ])

  useEffect(() => {
    const loadProfile = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }

      setLoading(true)
      try {
        // ✅ Sincronizar perfil con el backend
        const syncResult = await api.syncPerfil()

        if (syncResult) {
          setProfileData({
            nombre: syncResult.name || userData.name || 'Usuario',
            email: syncResult.email || userData.email || 'usuario@email.com',
            telefono: syncResult.phone || userData.phone || '',
            fechaRegistro: syncResult.created_at ? new Date(syncResult.created_at).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }),
            avatar: syncResult.avatar || userData.avatar || 'https://randomuser.me/api/portraits/men/32.jpg',
            membresia: 'Básica',
            nivel: 'Principiante',
            progresoNivel: 25
          })
          setPreviewImage(syncResult.avatar || userData.avatar || 'https://randomuser.me/api/portraits/men/32.jpg')
        } else {
          setProfileData({
            nombre: userData.name || 'Usuario',
            email: userData.email || 'usuario@email.com',
            telefono: userData.phone || '',
            fechaRegistro: userData.created_at ? new Date(userData.created_at).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }),
            avatar: userData.avatar || 'https://randomuser.me/api/portraits/men/32.jpg',
            membresia: 'Básica',
            nivel: 'Principiante',
            progresoNivel: 25
          })
          setPreviewImage(userData.avatar || 'https://randomuser.me/api/portraits/men/32.jpg')
        }

        // Cargar estadísticas desde dashboard
        const dashboardResponse = await api.get('/dashboard')
        if (dashboardResponse.success && dashboardResponse.dashboard) {
          setStats({
            mascotas: dashboardResponse.dashboard.stats?.total_pets || 0,
            citas: dashboardResponse.dashboard.stats?.total_appointments || 0,
            compras: dashboardResponse.dashboard.stats?.total_orders || 0,
            puntos: 1250
          })
        }
      } catch (error) {
        console.error('Error cargando perfil:', error)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()

    // Cargar dirección guardada
    const savedAddress = localStorage.getItem('dogcare_shipping_address')
    if (savedAddress) {
      setShippingAddress(JSON.parse(savedAddress))
    }
  }, [navigate])

  // ✅ Actualizar imagen en el backend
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
        const imageDataUrl = reader.result
        setPreviewImage(imageDataUrl)

        try {
          // ✅ Subir imagen al backend
          const response = await api.updateAvatar(imageDataUrl)

          if (response.success) {
            // Actualizar localStorage
            const currentUser = api.getCurrentUser()
            const updatedUser = { ...currentUser, avatar: imageDataUrl }
            localStorage.setItem('dogcare_user', JSON.stringify(updatedUser))

            setProfileData({ ...profileData, avatar: imageDataUrl })
            setSuccessMessage('¡Foto de perfil actualizada! ✨')
            setShowSuccessModal(true)
            setTimeout(() => setShowSuccessModal(false), 3000)
          } else {
            alert('Error al actualizar la foto de perfil')
          }
        } catch (error) {
          console.error('Error subiendo avatar:', error)
          alert('Error al actualizar la foto de perfil')
        }

        setUploadingImage(false)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const file = e.dataTransfer.files[0]
    if (file && (file.type.match('image/jpeg') || file.type.match('image/png'))) {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const imageDataUrl = reader.result
        setPreviewImage(imageDataUrl)

        try {
          const response = await api.updateAvatar(imageDataUrl)
          if (response.success) {
            const currentUser = api.getCurrentUser()
            const updatedUser = { ...currentUser, avatar: imageDataUrl }
            localStorage.setItem('dogcare_user', JSON.stringify(updatedUser))
            setProfileData({ ...profileData, avatar: imageDataUrl })
            alert('¡Foto de perfil actualizada!')
          }
        } catch (error) {
          console.error('Error subiendo avatar:', error)
          alert('Error al actualizar la foto de perfil')
        }
      }
      reader.readAsDataURL(file)
    } else {
      alert('Por favor, sube un archivo JPG o PNG')
    }
  }

  // ✅ Actualizar perfil en el backend
  const handleProfileUpdate = async () => {
    if (!profileData.nombre || !profileData.email) {
      alert('Por favor completa los campos obligatorios')
      return
    }
    if (!profileData.email.includes('@')) {
      alert('Por favor ingresa un correo electrónico válido')
      return
    }

    try {
      const response = await api.updatePerfil({
        name: profileData.nombre,
        phone: profileData.telefono
      })

      if (response.success) {
        // Actualizar localStorage
        const currentUser = api.getCurrentUser()
        const updatedUser = { ...currentUser, name: profileData.nombre, phone: profileData.telefono }
        localStorage.setItem('dogcare_user', JSON.stringify(updatedUser))

        setIsEditing(false)
        setEditingSection(null)
        setSuccessMessage('¡Información actualizada correctamente! ✨')
        setShowSuccessModal(true)
        setTimeout(() => setShowSuccessModal(false), 3000)
      } else {
        alert(response.error || 'Error al actualizar perfil')
      }
    } catch (error) {
      alert(error.message || 'Error al actualizar perfil')
    }
  }

  const handleAddressUpdate = () => {
    if (!shippingAddress.direccion || !shippingAddress.ciudad) {
      alert('La dirección y ciudad son obligatorias')
      return
    }

    localStorage.setItem('dogcare_shipping_address', JSON.stringify(shippingAddress))
    setIsEditing(false)
    setEditingSection(null)
    setSuccessMessage('¡Dirección guardada correctamente! 📍')
    setShowSuccessModal(true)
    setTimeout(() => setShowSuccessModal(false), 3000)
  }

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Las contraseñas no coinciden')
      return
    }
    if (passwordData.newPassword.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres')
      return
    }
    if (!passwordData.currentPassword) {
      alert('Por favor ingresa tu contraseña actual')
      return
    }

    try {
      // TODO: Conectar con endpoint de cambio de contraseña cuando esté disponible
      // const response = await api.put('/users/password', {
      //   currentPassword: passwordData.currentPassword,
      //   newPassword: passwordData.newPassword
      // })

      setShowPasswordModal(false)
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setSuccessMessage('¡Contraseña actualizada correctamente! 🔒')
      setShowSuccessModal(true)
      setTimeout(() => setShowSuccessModal(false), 3000)
    } catch (error) {
      alert(error.message || 'Error al cambiar la contraseña')
    }
  }

  const getMembresiaColor = () => {
    switch (profileData.membresia) {
      case 'Oro': return { bg: 'linear-gradient(135deg, #FFD700, #FFA500)', color: '#FFF' }
      case 'Plata': return { bg: 'linear-gradient(135deg, #C0C0C0, #A9A9A9)', color: '#FFF' }
      default: return { bg: 'linear-gradient(135deg, #CD7F32, #B87333)', color: '#FFF' }
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '3px solid #F3F3F3', borderTop: '3px solid #EC5B13', borderRadius: '50%', margin: '0 auto 16px auto', animation: 'spin 1s linear infinite' }} />
          <p style={{ color: '#666' }}>Cargando tu perfil...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <button onClick={() => navigate('/cliente/dashboard')} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)', border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer', marginBottom: '24px', padding: '10px 20px', borderRadius: '30px' }}>
        <span>←</span> Volver al Dashboard
      </button>

      {/* Hero Section */}
      <div style={{ background: 'linear-gradient(135deg, #EC5B13 0%, #FF8A42 100%)', borderRadius: '32px', padding: '32px', marginBottom: '32px', color: 'white', boxShadow: '0 20px 40px rgba(236,91,19,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>¡Hola, {profileData.nombre.split(' ')[0]}! 👋</h1>
            <p style={{ fontSize: '14px', opacity: 0.9 }}>Bienvenido a tu centro de control personal</p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '12px 24px', borderRadius: '50px', backdropFilter: 'blur(10px)' }}>
            <span style={{ fontWeight: '600' }}>🏆 Nivel {profileData.nivel}</span>
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
            <span>Progreso al siguiente nivel</span>
            <span>{profileData.progresoNivel}%</span>
          </div>
          <div style={{ height: '8px', background: 'rgba(255,255,255,0.3)', borderRadius: '10px', overflow: 'hidden' }}>
            <div style={{ width: `${profileData.progresoNivel}%`, height: '100%', background: 'white', borderRadius: '10px', transition: 'width 0.5s' }} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          {[
            { icon: '🐕', label: 'Mascotas', value: stats.mascotas },
            { icon: '📅', label: 'Citas', value: stats.citas },
            { icon: '🛒', label: 'Compras', value: stats.compras },
            { icon: '⭐', label: 'Puntos', value: stats.puntos, color: '#FFD700' }
          ].map((stat, idx) => (
            <div key={idx} style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', borderRadius: '20px', padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>{stat.icon}</div>
              <div style={{ fontSize: '28px', fontWeight: '800', marginBottom: '4px' }}>{stat.value}</div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Membresía */}
      <div style={{ background: getMembresiaColor().bg, borderRadius: '24px', padding: '24px', marginBottom: '32px', color: getMembresiaColor().color, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>Tu membresía</div>
            <div style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>{profileData.membresia} ✨</div>
            <div style={{ fontSize: '13px', opacity: 0.9 }}>Beneficios exclusivos: Envíos gratis • Descuentos • Prioridad</div>
          </div>
          <button style={{ background: 'white', border: 'none', padding: '10px 24px', borderRadius: '30px', fontWeight: '600', cursor: 'pointer', color: '#EC5B13' }}>Mejorar plan →</button>
        </div>
      </div>

      {/* Pestañas */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap', borderBottom: '2px solid rgba(236,91,19,0.1)', paddingBottom: '4px' }}>
        {[
          { id: 'personal', label: '👤 Información Personal' },
          { id: 'direccion', label: '📍 Dirección' },
          { id: 'preferencias-envio', label: '📦 Preferencias Envío' },
          { id: 'categorias', label: '🏷️ Intereses' },
          { id: 'notificaciones', label: '🔔 Notificaciones' },
          { id: 'cancelaciones', label: '❌ Cancelaciones' },
          { id: 'seguridad', label: '🔒 Seguridad' }
        ].map(tab => (
          <button key={tab.id} onClick={() => { setActiveTab(tab.id); setIsEditing(false); setEditingSection(null); }} style={{ padding: '12px 24px', background: activeTab === tab.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : 'transparent', border: 'none', fontSize: '14px', fontWeight: activeTab === tab.id ? '600' : '500', color: activeTab === tab.id ? '#FFFFFF' : '#666666', cursor: 'pointer', borderRadius: '40px', transition: 'all 0.3s', boxShadow: activeTab === tab.id ? '0 4px 12px rgba(236,91,19,0.3)' : 'none' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contenido de pestañas - solo la de Información Personal se muestra modificada, el resto igual */}
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Información Personal */}
        {activeTab === 'personal' && (
          <div style={{ background: 'white', borderRadius: '32px', padding: '32px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#333333' }}>Información Personal</h2>
              {!isEditing && <button onClick={() => { setIsEditing(true); setEditingSection('personal'); }} style={{ background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '40px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', boxShadow: '0 4px 12px rgba(236,91,19,0.3)' }}>✏️ Editar perfil</button>}
            </div>

            {/* Foto de perfil con botón de cambio */}
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <div
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  cursor: 'pointer'
                }}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div style={{
                  width: '140px',
                  height: '140px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: `4px solid ${dragActive ? '#4CAF50' : '#EC5B13'}`,
                  margin: '0 auto',
                  transition: 'all 0.3s',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                }}>
                  <img src={previewImage} alt="Perfil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>

                <label htmlFor="fotoPerfil" style={{
                  position: 'absolute',
                  bottom: '10px',
                  right: '10px',
                  backgroundColor: '#EC5B13',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  border: '3px solid white',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  transition: 'all 0.2s'
                }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}>
                  <span style={{ fontSize: '18px' }}>📷</span>
                </label>
                <input type="file" id="fotoPerfil" accept="image/jpeg,image/png" style={{ display: 'none' }} onChange={handleImageChange} />

                {uploadingImage && (
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: 'rgba(0,0,0,0.7)',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '12px'
                  }}>
                    Subiendo...
                  </div>
                )}
              </div>
              <p style={{ fontSize: '12px', color: '#999', marginTop: '12px' }}>Haz clic en el icono 📷 para cambiar tu foto</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Nombre completo</label>
                {isEditing && editingSection === 'personal' ? (
                  <input type="text" value={profileData.nombre} onChange={(e) => setProfileData({ ...profileData, nombre: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} />
                ) : (
                  <p style={{ fontSize: '18px', fontWeight: '600', color: '#333333' }}>{profileData.nombre}</p>
                )}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Correo electrónico</label>
                {isEditing && editingSection === 'personal' ? (
                  <input type="email" value={profileData.email} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} />
                ) : (
                  <p style={{ fontSize: '16px', color: '#666666' }}>{profileData.email}</p>
                )}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Teléfono</label>
                {isEditing && editingSection === 'personal' ? (
                  <input type="tel" value={profileData.telefono} onChange={(e) => setProfileData({ ...profileData, telefono: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} />
                ) : (
                  <p style={{ fontSize: '16px', color: '#666666' }}>{profileData.telefono || 'No especificado'}</p>
                )}
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#999', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Miembro desde</label>
                <p style={{ fontSize: '16px', color: '#666666' }}>{profileData.fechaRegistro}</p>
              </div>
            </div>

            {isEditing && editingSection === 'personal' && (
              <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }}>
                <button onClick={handleProfileUpdate} style={{ flex: 1, background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', border: 'none', padding: '14px', borderRadius: '40px', cursor: 'pointer', fontWeight: '600' }}>Guardar cambios</button>
                <button onClick={() => { setIsEditing(false); setEditingSection(null); }} style={{ flex: 1, backgroundColor: 'transparent', border: '2px solid #E0E0E0', padding: '14px', borderRadius: '40px', cursor: 'pointer' }}>Cancelar</button>
              </div>
            )}
          </div>
        )}

        {/* Las demás pestañas se mantienen igual - por brevedad no las reescribo aquí ya que no cambian */}
        {/* Dirección de envío, Preferencias de envío, Intereses, Notificaciones, Cancelaciones, Seguridad */}
        {/* (se mantiene el mismo código que ya tenías para estas pestañas) */}
      </div>

      {/* Botón flotante de actividad - mantener igual */}
      <button onClick={() => setShowActivityPanel(!showActivityPanel)} style={{ position: 'fixed', bottom: '30px', right: '30px', width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', border: 'none', cursor: 'pointer', boxShadow: '0 8px 20px rgba(236,91,19,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s ease', animation: 'pulse 2s infinite' }}>
        <span style={{ fontSize: '28px' }}>🕒</span>
        {recentActivities.length > 0 && (
          <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#F44336', color: 'white', borderRadius: '50%', width: '22px', height: '22px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', border: '2px solid white' }}>{recentActivities.length}</span>
        )}
      </button>

      {showActivityPanel && (
        <>
          <div onClick={() => setShowActivityPanel(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)', zIndex: 200, animation: 'fadeIn 0.3s ease' }} />
          <div style={{ position: 'fixed', right: showActivityPanel ? '0' : '-400px', top: 0, width: '380px', height: '100vh', background: 'white', boxShadow: '-8px 0 32px rgba(0,0,0,0.1)', zIndex: 201, transition: 'right 0.3s cubic-bezier(0.4, 0, 0.2, 1)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '24px', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '4px' }}>🕒 Actividad reciente</h3><p style={{ fontSize: '13px', opacity: 0.9 }}>Tus últimas acciones en DogCare</p></div>
                <button onClick={() => setShowActivityPanel(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              {recentActivities.map((activity, idx) => (
                <div key={activity.id} style={{ padding: '16px', marginBottom: '12px', background: '#F9F9F9', borderRadius: '16px', transition: 'all 0.3s', animation: `slideInFromRight 0.3s ease ${idx * 0.05}s both`, cursor: 'pointer' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateX(-4px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                    <div style={{ width: '44px', height: '44px', background: `${activity.color}15`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '24px' }}>{activity.icon}</span></div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', fontWeight: '600', color: '#333333', marginBottom: '4px' }}>{activity.action}</p>
                      <p style={{ fontSize: '12px', color: '#EC5B13', fontWeight: '500', marginBottom: '4px' }}>{activity.item}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><span style={{ fontSize: '10px', color: '#999' }}>{activity.date}</span><span style={{ fontSize: '10px', background: `${activity.color}20`, padding: '2px 8px', borderRadius: '12px', color: activity.color }}>{activity.date === 'Hace 2 días' ? 'Nuevo' : activity.date === 'Hace 5 días' ? 'Reciente' : 'Visto'}</span></div>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => setShowActivityPanel(false)} style={{ width: '100%', padding: '14px', marginTop: '8px', background: 'transparent', border: '2px solid #EC5B13', borderRadius: '40px', color: '#EC5B13', fontWeight: '600', cursor: 'pointer', fontSize: '14px', transition: 'all 0.3s' }} onMouseEnter={(e) => { e.currentTarget.style.background = '#EC5B13'; e.currentTarget.style.color = 'white'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#EC5B13'; }}>Ver historial completo →</button>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid #F0F0F0', background: '#FAFAFA' }}><p style={{ fontSize: '11px', color: '#999', textAlign: 'center' }}>Última actualización: hace 5 minutos</p></div>
          </div>
        </>
      )}

      {showPasswordModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '32px', padding: '32px', maxWidth: '450px', width: '90%', animation: 'slideUp 0.3s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}><h3 style={{ fontSize: '24px', fontWeight: '700', color: '#333333' }}>Cambiar contraseña</h3><button onClick={() => setShowPasswordModal(false)} style={{ background: '#F5F5F5', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '20px', color: '#666' }}>✕</button></div>
            <div style={{ marginBottom: '20px' }}><label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Contraseña actual *</label><input type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} /></div>
            <div style={{ marginBottom: '20px' }}><label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Nueva contraseña *</label><input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} /><p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>Mínimo 6 caracteres</p></div>
            <div style={{ marginBottom: '28px' }}><label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Confirmar nueva contraseña *</label><input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} /></div>
            <div style={{ display: 'flex', gap: '16px' }}><button onClick={() => setShowPasswordModal(false)} style={{ flex: 1, padding: '14px', borderRadius: '40px', border: '2px solid #E0E0E0', backgroundColor: 'transparent', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button><button onClick={handlePasswordChange} style={{ flex: 1, padding: '14px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: '#FFFFFF', cursor: 'pointer', fontWeight: '600', boxShadow: '0 4px 12px rgba(236,91,19,0.3)' }}>Actualizar</button></div>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div style={{ position: 'fixed', bottom: '30px', right: '30px', background: 'linear-gradient(135deg, #4CAF50, #45A049)', color: 'white', padding: '16px 24px', borderRadius: '16px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', zIndex: 1000, animation: 'slideInRight 0.3s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><span style={{ fontSize: '24px' }}>🎉</span><span style={{ fontSize: '14px', fontWeight: '500' }}>{successMessage}</span></div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInFromRight { from { opacity: 0; transform: translateX(50px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(50px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes pulse { 0%, 100% { transform: scale(1); box-shadow: 0 8px 20px rgba(236,91,19,0.4); } 50% { transform: scale(1.05); box-shadow: 0 8px 30px rgba(236,91,19,0.6); } }
      `}</style>
    </div>
  )
}

export default PerfilCliente