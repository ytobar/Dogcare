// src/components/MenuCuidador.jsx
import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const MenuCuidador = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(true)
  const [user, setUser] = useState(null)
  const [userAvatar, setUserAvatar] = useState(null)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [currentEmail, setCurrentEmail] = useState(null)

  // Función para cargar los datos del usuario
  const loadUserData = () => {
    const storedUser = localStorage.getItem('dogcare_user')
    if (storedUser) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
      setUserAvatar(userData.avatar || 'https://randomuser.me/api/portraits/women/32.jpg')
      const email = localStorage.getItem('dogcare_current_user_email') || userData.email
      setCurrentEmail(email)
      loadNotifications(email)
    }
  }

  useEffect(() => {
    // Cargar datos iniciales
    loadUserData()

    // Crear un intervalo para verificar cambios en localStorage (solución para misma pestaña)
    const interval = setInterval(() => {
      const storedUser = localStorage.getItem('dogcare_user')
      if (storedUser) {
        const userData = JSON.parse(storedUser)
        // Solo actualizar si el avatar cambió
        if (userData.avatar !== userAvatar) {
          setUser(userData)
          setUserAvatar(userData.avatar || 'https://randomuser.me/api/portraits/women/32.jpg')
        }
        // Actualizar nombre si cambió
        if (user && userData.name !== user.name) {
          setUser(userData)
        }
      }
    }, 500) // Verificar cada 500ms

    // Escuchar cambios en localStorage (para otras pestañas)
    const handleStorageChange = (e) => {
      if (e.key === 'dogcare_user') {
        loadUserData()
      }
    }
    window.addEventListener('storage', handleStorageChange)

    // También escuchar un evento personalizado que dispararemos desde PerfilCuidador
    const handleAvatarUpdate = () => {
      loadUserData()
    }
    window.addEventListener('avatarUpdated', handleAvatarUpdate)

    return () => {
      clearInterval(interval)
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('avatarUpdated', handleAvatarUpdate)
    }
  }, [])

  const loadNotifications = (email) => {
    if (!email) return
    const key = `dogcare_notifications_cuidador_${email}`
    const stored = localStorage.getItem(key)
    if (stored) {
      setNotifications(JSON.parse(stored))
    } else {
      setNotifications([])
    }
  }

  const noLeidas = notifications.filter(n => !n.leida).length

  const marcarTodas = () => {
    const updated = notifications.map(n => ({ ...n, leida: true }))
    setNotifications(updated)
    localStorage.setItem(`dogcare_notifications_cuidador_${currentEmail}`, JSON.stringify(updated))
  }

  const eliminarTodas = () => {
    setNotifications([])
    localStorage.setItem(`dogcare_notifications_cuidador_${currentEmail}`, JSON.stringify([]))
  }

  const marcarLeida = (id) => {
    const updated = notifications.map(n => n.id === id ? { ...n, leida: true } : n)
    setNotifications(updated)
    localStorage.setItem(`dogcare_notifications_cuidador_${currentEmail}`, JSON.stringify(updated))
  }

  const formatearFecha = (fecha) => {
    const diff = Math.floor((new Date() - new Date(fecha)) / 60000)
    if (diff < 1) return 'Ahora'
    if (diff < 60) return `Hace ${diff} min`
    if (diff < 1440) return `Hace ${Math.floor(diff / 60)}h`
    return `Hace ${Math.floor(diff / 1440)}d`
  }

  const handleLogout = () => {
    localStorage.removeItem('dogcare_user')
    localStorage.removeItem('dogcare_user_role')
    localStorage.removeItem('dogcare_current_user_email')
    navigate('/login')
  }

  const menuItems = [
    { path: '/cuidador/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/cuidador/mis-servicios', icon: '📋', label: 'Mis Servicios' },
    { path: '/cuidador/servicios-contratados', icon: '📦', label: 'Servicios Contratados' },
    { path: '/cuidador/calendario-disponibilidad', icon: '📅', label: 'Mi Disponibilidad' },
    { path: '/cuidador/historial-actividades', icon: '📊', label: 'Historial' },
    { path: '/cuidador/resenas', icon: '⭐', label: 'Reseñas' },
    { path: '/cuidador/perfil', icon: '👤', label: 'Mi Perfil' },
  ]

  const menuWidthOpen = 220
  const menuWidthClosed = 70

  const getAvatar = () => userAvatar || 'https://randomuser.me/api/portraits/women/32.jpg'
  
  const getUserName = () => {
    if (user) return user.name || 'Cuidador'
    return 'Cuidador'
  }
  
  const getUserEmail = () => {
    if (user) return user.email || 'cuidador@dogcare.com'
    return 'cargando...'
  }

  return (
    <>
      <div style={{
        width: isMenuOpen ? `${menuWidthOpen}px` : `${menuWidthClosed}px`,
        backgroundColor: 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(10px)',
        borderRight: '1px solid rgba(236,91,19,0.1)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
        zIndex: 10,
        boxShadow: '4px 0 20px rgba(0,0,0,0.05)'
      }}>
        {/* Logo */}
        <div style={{ 
          padding: isMenuOpen ? '24px 20px' : '24px 0', 
          borderBottom: '1px solid rgba(236,91,19,0.1)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: isMenuOpen ? 'space-between' : 'center', 
          flexDirection: isMenuOpen ? 'row' : 'column', 
          gap: isMenuOpen ? 0 : '16px' 
        }}>
          {isMenuOpen && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ 
                width: '32px', 
                height: '32px', 
                background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', 
                borderRadius: '10px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                boxShadow: '0 4px 12px rgba(236,91,19,0.3)' 
              }}>
                <span style={{ fontSize: '18px' }}>🐾</span>
              </div>
              <div>
                <span style={{ 
                  fontSize: '18px', 
                  fontWeight: '800', 
                  background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', 
                  WebkitBackgroundClip: 'text', 
                  WebkitTextFillColor: 'transparent' 
                }}>
                  DogCare Care
                </span>
                <p style={{ fontSize: '10px', color: '#999', margin: 0 }}>Portal Cuidador</p>
              </div>
            </div>
          )}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)} 
            style={{ 
              background: 'rgba(236,91,19,0.1)', 
              border: 'none', 
              cursor: 'pointer', 
              fontSize: '14px', 
              color: '#EC5B13', 
              padding: '8px', 
              borderRadius: '12px', 
              width: isMenuOpen ? '32px' : '36px', 
              height: isMenuOpen ? '32px' : '36px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}
          >
            {isMenuOpen ? '◀' : '▶'}
          </button>
        </div>

        {/* Perfil del cuidador - CON AVATAR DINÁMICO */}
        <div style={{ 
          padding: isMenuOpen ? '24px 20px' : '20px 0', 
          borderBottom: '1px solid rgba(236,91,19,0.1)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: isMenuOpen ? 'flex-start' : 'center', 
          gap: '14px' 
        }}>
          <div style={{ 
            width: isMenuOpen ? '48px' : '40px', 
            height: isMenuOpen ? '48px' : '40px', 
            borderRadius: '50%', 
            overflow: 'hidden', 
            border: '3px solid #EC5B13', 
            boxShadow: '0 4px 12px rgba(236,91,19,0.2)' 
          }}>
            <img 
              src={getAvatar()} 
              alt="Avatar" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                e.target.src = 'https://randomuser.me/api/portraits/women/32.jpg'
              }}
            />
          </div>
          {isMenuOpen && (
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#333333', marginBottom: '2px' }}>
                {getUserName()}
              </h3>
              <p style={{ fontSize: '10px', color: '#EC5B13', fontWeight: '500' }}>
                {getUserEmail()}
              </p>
            </div>
          )}
        </div>

        {/* Menú */}
        <nav style={{ flex: 1, padding: '20px 0' }}>
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.path
            return (
              <Link 
                key={index} 
                to={item.path} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: isMenuOpen ? 'flex-start' : 'center', 
                  gap: '14px', 
                  padding: isMenuOpen ? '12px 20px' : '14px 0', 
                  margin: '4px 12px', 
                  borderRadius: '14px', 
                  textDecoration: 'none', 
                  backgroundColor: isActive ? 'rgba(236,91,19,0.1)' : 'transparent', 
                  color: isActive ? '#EC5B13' : '#666666', 
                  transition: 'all 0.2s', 
                  fontWeight: isActive ? '600' : '500' 
                }}
              >
                <span style={{ fontSize: '22px' }}>{item.icon}</span>
                {isMenuOpen && <span style={{ fontSize: '14px' }}>{item.label}</span>}
              </Link>
            )
          })}

          {/* Notificaciones */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: isMenuOpen ? 'flex-start' : 'center', 
                gap: '14px', 
                padding: isMenuOpen ? '12px 20px' : '14px 0', 
                margin: '4px 12px', 
                borderRadius: '14px', 
                width: isMenuOpen ? 'auto' : '44px', 
                background: showNotifications ? 'rgba(236,91,19,0.1)' : 'transparent', 
                border: 'none', 
                cursor: 'pointer', 
                color: '#666', 
                position: 'relative' 
              }}
            >
              <span style={{ fontSize: '22px' }}>🔔</span>
              {isMenuOpen && <span style={{ fontSize: '14px' }}>Notificaciones</span>}
              {noLeidas > 0 && (
                <span style={{ 
                  position: 'absolute', 
                  top: '-5px', 
                  right: isMenuOpen ? '-5px' : '5px', 
                  background: '#F44336', 
                  color: 'white', 
                  borderRadius: '50%', 
                  width: '18px', 
                  height: '18px', 
                  fontSize: '10px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}>
                  {noLeidas}
                </span>
              )}
            </button>
          </div>
        </nav>

        {/* Cerrar sesión */}
        <div style={{ 
          padding: isMenuOpen ? '20px' : '20px 0', 
          borderTop: '1px solid rgba(236,91,19,0.1)' 
        }}>
          <button 
            onClick={handleLogout}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: isMenuOpen ? 'flex-start' : 'center', 
              gap: '14px', 
              padding: isMenuOpen ? '12px 20px' : '14px 0', 
              margin: '0 12px', 
              borderRadius: '14px', 
              textDecoration: 'none', 
              color: '#FF6B6B', 
              transition: 'all 0.2s',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              width: isMenuOpen ? 'auto' : '44px'
            }}
          >
            <span style={{ fontSize: '20px' }}>🚪</span>
            {isMenuOpen && <span style={{ fontSize: '14px', fontWeight: '500' }}>Cerrar sesión</span>}
          </button>
        </div>
      </div>

      {/* Panel de notificaciones */}
      {showNotifications && (
        <>
          <div 
            onClick={() => setShowNotifications(false)} 
            style={{ 
              position: 'fixed', 
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0, 
              backgroundColor: 'rgba(0,0,0,0.5)', 
              zIndex: 999, 
              backdropFilter: 'blur(2px)' 
            }} 
          />
          <div style={{ 
            position: 'fixed', 
            top: '50%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)', 
            width: '420px', 
            maxHeight: '550px', 
            backgroundColor: 'white', 
            borderRadius: '24px', 
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)', 
            zIndex: 1000, 
            display: 'flex', 
            flexDirection: 'column', 
            overflow: 'hidden' 
          }}>
            <div style={{ 
              padding: '20px 24px', 
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', 
              color: 'white' 
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>🔔 Notificaciones</h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px', opacity: 0.9 }}>
                    {noLeidas > 0 ? `Tienes ${noLeidas} notificación${noLeidas !== 1 ? 'es' : ''} sin leer` : 'No hay notificaciones nuevas'}
                  </p>
                </div>
                <button 
                  onClick={() => setShowNotifications(false)} 
                  style={{ 
                    background: 'rgba(255,255,255,0.2)', 
                    border: 'none', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    cursor: 'pointer', 
                    color: 'white', 
                    fontSize: '18px' 
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
            {notifications.length > 0 && (
              <div style={{ 
                padding: '12px 20px', 
                borderBottom: '1px solid #f0f0f0', 
                display: 'flex', 
                gap: '20px', 
                background: '#fafafa' 
              }}>
                <button 
                  onClick={marcarTodas} 
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: '#EC5B13', 
                    fontSize: '13px', 
                    cursor: 'pointer', 
                    fontWeight: '500' 
                  }}
                >
                  ✓ Marcar todas
                </button>
                <button 
                  onClick={eliminarTodas} 
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    color: '#F44336', 
                    fontSize: '13px', 
                    cursor: 'pointer', 
                    fontWeight: '500' 
                  }}
                >
                  🗑 Limpiar todo
                </button>
              </div>
            )}
            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '400px', padding: '8px 0' }}>
              {notifications.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <span style={{ fontSize: '56px', opacity: 0.5 }}>🔔</span>
                  <p style={{ color: '#999', marginTop: '16px', fontSize: '14px' }}>No hay notificaciones</p>
                </div>
              ) : (
                notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    onClick={() => { 
                      marcarLeida(notif.id); 
                      setShowNotifications(false); 
                      if (notif.link) navigate(notif.link); 
                    }} 
                    style={{ 
                      padding: '16px 20px', 
                      margin: '4px 12px', 
                      borderRadius: '16px', 
                      backgroundColor: notif.leida ? '#fff' : '#FEF3E8', 
                      border: notif.leida ? '1px solid #f0f0f0' : '1px solid rgba(236,91,19,0.2)', 
                      cursor: 'pointer', 
                      transition: 'all 0.2s' 
                    }}
                  >
                    <div style={{ display: 'flex', gap: '14px' }}>
                      <div style={{ 
                        width: '44px', 
                        height: '44px', 
                        background: '#FEF3E8', 
                        borderRadius: '12px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center' 
                      }}>
                        <span style={{ fontSize: '22px' }}>{notif.icon}</span>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          marginBottom: '4px' 
                        }}>
                          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>
                            {notif.titulo}
                          </span>
                          <span style={{ fontSize: '10px', color: '#999' }}>
                            {formatearFecha(notif.fecha)}
                          </span>
                        </div>
                        <p style={{ fontSize: '13px', color: '#666', margin: 0, lineHeight: '1.4' }}>
                          {notif.mensaje}
                        </p>
                      </div>
                    </div>
                    {!notif.leida && (
                      <div style={{ 
                        position: 'absolute', 
                        right: '24px', 
                        marginTop: '-32px', 
                        width: '8px', 
                        height: '8px', 
                        background: '#EC5B13', 
                        borderRadius: '50%' 
                      }} />
                    )}
                  </div>
                ))
              )}
            </div>
            <div style={{ 
              padding: '12px 20px', 
              borderTop: '1px solid #f0f0f0', 
              textAlign: 'center', 
              background: '#fafafa' 
            }}>
              <p style={{ margin: 0, fontSize: '11px', color: '#999' }}>Notificaciones de DogCare Care</p>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default MenuCuidador