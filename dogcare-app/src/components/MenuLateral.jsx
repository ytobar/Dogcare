// src/components/MenuLateral.jsx
import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import io from 'socket.io-client'

const MenuLateral = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(true)
  const [user, setUser] = useState(null)
  const [userAvatar, setUserAvatar] = useState(null)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [socket, setSocket] = useState(null)
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const showToastNotification = (message) => {
    const toast = document.createElement('div')
    toast.textContent = `🔔 ${message}`
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, #EC5B13, #FF8A42);
      color: white;
      padding: 12px 20px;
      border-radius: 12px;
      z-index: 10000;
      font-size: 14px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      animation: slideInRight 0.3s ease;
    `
    document.body.appendChild(toast)
    setTimeout(() => toast.remove(), 4000)
  }

  const loadNotifications = async () => {
    try {
      const response = await api.get('/notifications')
      if (response.success) {
        setNotifications(response.notifications || [])
        setUnreadCount(response.unreadCount || 0)
      }
    } catch (error) {
      console.error('Error cargando notificaciones:', error)
    }
  }

  const loadUserData = () => {
    const userData = api.getCurrentUser()
    if (userData) {
      setUser(userData)
      setUserAvatar(userData.avatar || 'https://randomuser.me/api/portraits/men/32.jpg')
      loadNotifications()
    }
  }

  const handleLogout = () => {
    setShowLogoutModal(true)
  }

  const confirmLogout = () => {
    if (socket) {
      socket.disconnect()
    }
    api.logout()
    setShowLogoutModal(false)
    navigate('/login')
  }

  useEffect(() => {
    const handleUserLoggedIn = (event) => {
      loadUserData()
    }
    window.addEventListener('userLoggedIn', handleUserLoggedIn)
    return () => {
      window.removeEventListener('userLoggedIn', handleUserLoggedIn)
    }
  }, [])

  useEffect(() => {
    loadUserData()
    const newSocket = io('http://localhost:3001')
    setSocket(newSocket)
    const userId = api.getCurrentUser()?.id
    if (userId) {
      newSocket.emit('register-user', userId)
    }
    newSocket.on('new-notification', (notification) => {
      showToastNotification(notification.message)
      loadNotifications()
    })
    const interval = setInterval(() => {
      if (api.isAuthenticated()) {
        loadNotifications()
      }
    }, 30000)
    return () => {
      clearInterval(interval)
      if (newSocket) {
        newSocket.disconnect()
      }
    }
  }, [])

  useEffect(() => {
    if (socket && api.getCurrentUser()?.id) {
      socket.emit('register-user', api.getCurrentUser().id)
    }
  }, [socket, user])

  const marcarTodas = async () => {
    try {
      await api.put('/notifications/read-all')
      await loadNotifications()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const eliminarTodas = async () => {
    try {
      await api.delete('/notifications')
      setNotifications([])
      setUnreadCount(0)
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const marcarLeida = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`)
      await loadNotifications()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const formatearFecha = (fecha) => {
    const diff = Math.floor((new Date() - new Date(fecha)) / 60000)
    if (diff < 1) return 'Ahora'
    if (diff < 60) return `Hace ${diff} min`
    if (diff < 1440) return `Hace ${Math.floor(diff / 60)}h`
    return `Hace ${Math.floor(diff / 1440)}d`
  }

  const getNotifIcon = (type) => {
    const icons = {
      cita_creada: '📅',
      cita_cancelada: '❌',
      cita_completada: '✅',
      mascota_creada: '🐕',
      pedido_creado: '🛍️',
      producto_creado: '🆕',
      usuario_registrado: '👤',
      bienvenida: '🎉',
      sistema: '🔔'
    }
    return icons[type] || '🔔'
  }

  // ✅ OBTENER EL ROL DEL USUARIO
  const getUserRole = () => {
    return api.getCurrentRole() || user?.role || user?.rol
  }

  // ✅ MENÚ PARA CLIENTE
  const menuCliente = [
    { path: '/cliente/dashboard', icon: '🏠', label: 'Inicio' },
    { path: '/cliente/mis-perros', icon: '🐕', label: 'Mis Perros' },
    { path: '/cliente/mis-citas', icon: '📅', label: 'Citas' },
    { path: '/cliente/tienda', icon: '🛒', label: 'Tienda' },
    { path: '/cliente/mis-pedidos', icon: '📦', label: 'Mis Pedidos' },
    { path: '/cliente/reportes-medicos', icon: '📊', label: 'Reportes Médicos' },
    { path: '/cliente/guias-primeros-auxilios', icon: '📚', label: 'Primeros Auxilios' },
    { path: '/cliente/perfil', icon: '👤', label: 'Perfil' },
  ]

  // ✅ MENÚ PARA VETERINARIO (CON NUEVA OPCIÓN)
  const menuVeterinario = [
    { path: '/veterinario/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/veterinario/buscar-pacientes', icon: '🔍', label: 'Buscar Pacientes' },
    { path: '/veterinario/agenda', icon: '📅', label: 'Mi Agenda' },
    { path: '/veterinario/citas-pendientes', icon: '⏳', label: 'Citas Pendientes' }, // ✅ NUEVA OPCIÓN
    { path: '/veterinario/gestion-guias', icon: '📚', label: 'Gestión de Guías' },
    { path: '/veterinario/estadisticas', icon: '📊', label: 'Estadísticas' },
    { path: '/veterinario/perfil', icon: '👤', label: 'Mi Perfil' },
  ]

  // ✅ MENÚ PARA CUIDADOR (CORREGIDO)
  const menuCuidador = [
    { path: '/cuidador/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/cuidador/mis-servicios', icon: '📋', label: 'Mis Servicios' },
    { path: '/cuidador/calendario-disponibilidad', icon: '📅', label: 'Disponibilidad' },
    { path: '/cuidador/servicios-contratados', icon: '📦', label: 'Contrataciones' },
    { path: '/cuidador/historial-actividades', icon: '📝', label: 'Actividades' },
    { path: '/cuidador/resenas', icon: '⭐', label: 'Reseñas' },
    { path: '/cuidador/perfil', icon: '👤', label: 'Mi Perfil' },
  ]

  // ✅ MENÚ PARA ADMINISTRADOR
  const menuAdmin = [
    { path: '/admin/dashboard', icon: '🏠', label: 'Dashboard' },
    { path: '/admin/gestion-usuarios', icon: '👥', label: 'Gestión de Usuarios' },
    { path: '/admin/moderacion-guias', icon: '📚', label: 'Moderación de Guías' },
    { path: '/admin/gestion-productos', icon: '🛍️', label: 'Gestión de Productos' },
    { path: '/admin/finanzas', icon: '💰', label: 'Finanzas' },
    { path: '/admin/gestion-pagos', icon: '💳', label: 'Gestión de Pagos' },
    { path: '/admin/configurar-comisiones', icon: '📊', label: 'Configurar Comisiones' },
    { path: '/admin/facturacion', icon: '📄', label: 'Facturación' },
    { path: '/admin/exportar-finanzas', icon: '📥', label: 'Exportar Finanzas' },
    { path: '/admin/reportes-estadisticas', icon: '📈', label: 'Reportes y Estadísticas' },
    { path: '/admin/configuracion-general', icon: '⚙️', label: 'Configuración' },
    { path: '/admin/bandeja-mensajes', icon: '💬', label: 'Bandeja de Mensajes' },
    { path: '/admin/perfil', icon: '👤', label: 'Mi Perfil' },
  ]

  // ✅ SELECCIONAR MENÚ SEGÚN EL ROL
  const getMenuItems = () => {
    const role = getUserRole()
    const userRole = role?.toLowerCase() || ''

    if (userRole === 'cliente') return menuCliente
    if (userRole === 'veterinario') return menuVeterinario
    if (userRole === 'cuidador') return menuCuidador
    if (userRole === 'admin' || userRole === 'administrador') return menuAdmin

    return menuCliente
  }

  const menuItems = getMenuItems()
  const userRole = getUserRole()
  const isAdmin = userRole === 'admin' || userRole === 'administrador'
  const isVeterinario = userRole === 'veterinario'
  const isCuidador = userRole === 'cuidador'
  const isCliente = userRole === 'cliente'

  const menuWidthOpen = 220
  const menuWidthClosed = 70

  const getUserName = () => {
    if (user) return user.name || user.nombre || 'Usuario'
    return 'Cargando...'
  }

  const getUserEmail = () => {
    if (user) return user.email || 'usuario@email.com'
    return 'cargando...'
  }

  const getAvatar = () => userAvatar || 'https://randomuser.me/api/portraits/men/32.jpg'

  // Mostrar el rol para depuración
  console.log('🔍 MenuLateral - Rol detectado:', userRole)

  if (!api.isAuthenticated()) {
    return null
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
              <span style={{
                fontSize: '20px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                DogCare
              </span>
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

        {/* Perfil del usuario */}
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
                e.target.src = 'https://randomuser.me/api/portraits/men/32.jpg'
              }}
            />
          </div>
          {isMenuOpen && (
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#333333', marginBottom: '4px' }}>
                {getUserName()}
              </h3>
              <p style={{ fontSize: '11px', color: '#EC5B13', fontWeight: '500' }}>
                {getUserEmail()}
              </p>
              <p style={{ fontSize: '10px', color: '#999', marginTop: '2px' }}>
                {isAdmin ? '👑 Administrador' : isVeterinario ? '🩺 Veterinario' : isCuidador ? '🧹 Cuidador' : '🐕 Cliente'}
              </p>
            </div>
          )}
        </div>

        {/* Menú de navegación dinámico según rol */}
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
              {unreadCount > 0 && (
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
                  {unreadCount}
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
            <div style={{ padding: '20px 24px', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>🔔 Notificaciones</h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px', opacity: 0.9 }}>
                    {unreadCount > 0 ? `Tienes ${unreadCount} notificación${unreadCount !== 1 ? 'es' : ''} sin leer` : 'No hay notificaciones nuevas'}
                  </p>
                </div>
                <button onClick={() => setShowNotifications(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', color: 'white', fontSize: '18px' }}>✕</button>
              </div>
            </div>
            {notifications.length > 0 && (
              <div style={{ padding: '12px 20px', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: '20px', background: '#fafafa' }}>
                <button onClick={marcarTodas} style={{ background: 'none', border: 'none', color: '#EC5B13', fontSize: '13px', cursor: 'pointer', fontWeight: '500' }}>✓ Marcar todas</button>
                <button onClick={eliminarTodas} style={{ background: 'none', border: 'none', color: '#F44336', fontSize: '13px', cursor: 'pointer', fontWeight: '500' }}>🗑 Limpiar todo</button>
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
                    onClick={() => { marcarLeida(notif.id); setShowNotifications(false) }}
                    style={{
                      padding: '16px 20px',
                      margin: '4px 12px',
                      borderRadius: '16px',
                      backgroundColor: notif.is_read ? '#fff' : '#FEF3E8',
                      border: notif.is_read ? '1px solid #f0f0f0' : '1px solid rgba(236,91,19,0.2)',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', gap: '14px' }}>
                      <div style={{ width: '44px', height: '44px', background: '#FEF3E8', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '22px' }}>{getNotifIcon(notif.type)}</span>
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#333' }}>{notif.type?.replace(/_/g, ' ').toUpperCase() || 'Notificación'}</span>
                          <span style={{ fontSize: '10px', color: '#999' }}>{formatearFecha(notif.created_at)}</span>
                        </div>
                        <p style={{ fontSize: '13px', color: '#666', margin: 0, lineHeight: '1.4' }}>{notif.message}</p>
                      </div>
                    </div>
                    {!notif.is_read && <div style={{ position: 'absolute', right: '24px', top: '24px', width: '8px', height: '8px', background: '#EC5B13', borderRadius: '50%' }} />}
                  </div>
                ))
              )}
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid #f0f0f0', textAlign: 'center', background: '#fafafa' }}>
              <p style={{ margin: 0, fontSize: '11px', color: '#999' }}>Notificaciones de DogCare</p>
            </div>
          </div>
        </>
      )}

      {/* ✅ MODAL DE CONFIRMACIÓN - FUNCIONA PARA TODOS LOS ROLES */}
      {showLogoutModal && (
        <>
          <div
            onClick={() => setShowLogoutModal(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(4px)',
              zIndex: 1000,
              animation: 'fadeIn 0.3s ease'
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
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            zIndex: 1001,
            overflow: 'hidden',
            animation: 'slideUp 0.3s ease'
          }}>
            <div style={{
              padding: '24px',
              textAlign: 'center',
              background: 'linear-gradient(135deg, #FFF5F0, #FFFFFF)'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                background: '#FEF3E8',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto'
              }}>
                <span style={{ fontSize: '32px' }}>🚪</span>
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Cerrar sesión</h3>
              <p style={{ fontSize: '14px', color: '#666666', marginBottom: '24px', lineHeight: '1.5' }}>¿Estás seguro de que deseas cerrar sesión?</p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => setShowLogoutModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '40px',
                    border: '1px solid #E0E0E0',
                    background: 'transparent',
                    color: '#666666',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#F5F5F5'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmLogout}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '40px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                >
                  Sí, cerrar sesión
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translate(-50%, -40%); } to { opacity: 1; transform: translate(-50%, -50%); } }
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      `}</style>
    </>
  )
}

export default MenuLateral