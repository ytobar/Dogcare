// src/components/Header.jsx
import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'

const Header = () => {
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [userRole, setUserRole] = useState(null)
    const [menuOpen, setMenuOpen] = useState(false)
    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)

    // Cargar datos del usuario
    useEffect(() => {
        const currentUser = api.getCurrentUser()
        const role = api.getCurrentRole()
        setUser(currentUser)
        setUserRole(role)

        // Cargar notificaciones (opcional)
        loadNotifications()
    }, [])

    const loadNotifications = async () => {
        try {
            // TODO: Conectar con endpoint de notificaciones
            // const response = await api.get('/notifications')
            // setNotifications(response.notifications)
            // setUnreadCount(response.unreadCount)
        } catch (error) {
            console.error('Error cargando notificaciones:', error)
        }
    }

    const handleLogout = () => {
        api.logout()
        navigate('/login')
    }

    // Obtener iniciales del nombre
    const getInitials = (name) => {
        if (!name) return '👤'
        return name.charAt(0).toUpperCase()
    }

    // Obtener avatar por rol
    const getAvatarByRole = (role) => {
        const avatars = {
            'cliente': '🐕',
            'veterinario': '🩺',
            'cuidador': '🧹',
            'admin': '👑',
            'administrador': '👑'
        }
        return avatars[role] || '🐾'
    }

    // Obtener color de fondo del avatar por rol
    const getAvatarColor = (role) => {
        const colors = {
            'cliente': '#EC5B13',
            'veterinario': '#2196F3',
            'cuidador': '#4CAF50',
            'admin': '#9C27B0',
            'administrador': '#9C27B0'
        }
        return colors[role] || '#EC5B13'
    }

    return (
        <header style={{
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E0E0E0',
            padding: '0 24px',
            position: 'sticky',
            top: 0,
            zIndex: 1000
        }}>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                maxWidth: '1400px',
                margin: '0 auto',
                height: '70px'
            }}>
                {/* Logo */}
                <Link to="/" style={{ textDecoration: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            backgroundColor: '#EC5B13',
                            borderRadius: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <span style={{ fontSize: '22px' }}>🐾</span>
                        </div>
                        <span style={{
                            fontSize: '20px',
                            fontWeight: 'bold',
                            color: '#EC5B13'
                        }}>
                            DogCare
                        </span>
                    </div>
                </Link>

                {/* Navegación central - solo visible en desktop */}
                {user && (
                    <div style={{
                        display: 'flex',
                        gap: '32px',
                        alignItems: 'center',
                        '@media (max-width: 768px)': {
                            display: 'none'
                        }
                    }}>
                        <Link to="/dashboard" style={{
                            color: '#666',
                            textDecoration: 'none',
                            fontSize: '14px',
                            fontWeight: '500'
                        }}>
                            Inicio
                        </Link>

                        {userRole === 'cliente' && (
                            <>
                                <Link to="/cliente/mis-perros" style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}>
                                    Mis Perros
                                </Link>
                                <Link to="/cliente/citas" style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}>
                                    Citas
                                </Link>
                                <Link to="/tienda" style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}>
                                    Tienda
                                </Link>
                            </>
                        )}

                        {userRole === 'veterinario' && (
                            <>
                                <Link to="/veterinario/agenda" style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}>
                                    Agenda
                                </Link>
                                <Link to="/veterinario/pacientes" style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}>
                                    Pacientes
                                </Link>
                            </>
                        )}

                        {userRole === 'admin' && (
                            <>
                                <Link to="/admin/usuarios" style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}>
                                    Usuarios
                                </Link>
                                <Link to="/admin/dashboard" style={{
                                    color: '#666',
                                    textDecoration: 'none',
                                    fontSize: '14px',
                                    fontWeight: '500'
                                }}>
                                    Estadísticas
                                </Link>
                            </>
                        )}
                    </div>
                )}

                {/* Menú de usuario */}
                {user ? (
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '8px 12px',
                                borderRadius: '40px',
                                transition: 'background-color 0.2s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F5F5F5'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                            {/* Notificaciones */}
                            {unreadCount > 0 && (
                                <div style={{ position: 'relative' }}>
                                    <span style={{ fontSize: '20px' }}>🔔</span>
                                    <span style={{
                                        position: 'absolute',
                                        top: '-8px',
                                        right: '-8px',
                                        backgroundColor: '#EC5B13',
                                        color: 'white',
                                        fontSize: '10px',
                                        borderRadius: '50%',
                                        width: '16px',
                                        height: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        {unreadCount}
                                    </span>
                                </div>
                            )}

                            {/* Avatar */}
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                backgroundColor: getAvatarColor(userRole),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '18px'
                            }}>
                                {getAvatarByRole(userRole)}
                            </div>

                            {/* Nombre */}
                            <span style={{
                                fontSize: '14px',
                                fontWeight: '500',
                                color: '#333'
                            }}>
                                {user?.name || user?.email?.split('@')[0] || 'Usuario'}
                            </span>

                            {/* Flecha */}
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{
                                transform: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.2s ease'
                            }}>
                                <path d="M6 8L1 3H11L6 8Z" fill="#999" />
                            </svg>
                        </button>

                        {/* Menú desplegable */}
                        {menuOpen && (
                            <div style={{
                                position: 'absolute',
                                top: '100%',
                                right: 0,
                                marginTop: '8px',
                                backgroundColor: 'white',
                                borderRadius: '12px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                minWidth: '200px',
                                zIndex: 1001
                            }}>
                                <Link to="/perfil" style={{ textDecoration: 'none' }}>
                                    <div style={{
                                        padding: '12px 16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        borderBottom: '1px solid #F0F0F0',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.2s ease'
                                    }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8F9FA'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                                        onClick={() => setMenuOpen(false)}>
                                        <span>👤</span>
                                        <span style={{ color: '#333', fontSize: '14px' }}>Mi Perfil</span>
                                    </div>
                                </Link>

                                <Link to="/configuracion" style={{ textDecoration: 'none' }}>
                                    <div style={{
                                        padding: '12px 16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        borderBottom: '1px solid #F0F0F0',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.2s ease'
                                    }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8F9FA'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                                        onClick={() => setMenuOpen(false)}>
                                        <span>⚙️</span>
                                        <span style={{ color: '#333', fontSize: '14px' }}>Configuración</span>
                                    </div>
                                </Link>

                                <div
                                    onClick={() => {
                                        setMenuOpen(false)
                                        handleLogout()
                                    }}
                                    style={{
                                        padding: '12px 16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.2s ease'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8F9FA'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                                >
                                    <span>🚪</span>
                                    <span style={{ color: '#EC5B13', fontSize: '14px' }}>Cerrar Sesión</span>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Link to="/login">
                            <button style={{
                                backgroundColor: 'transparent',
                                color: '#EC5B13',
                                padding: '8px 20px',
                                borderRadius: '40px',
                                border: '1px solid #EC5B13',
                                fontSize: '14px',
                                fontWeight: '500',
                                cursor: 'pointer'
                            }}>
                                Iniciar Sesión
                            </button>
                        </Link>
                        <Link to="/register">
                            <button style={{
                                backgroundColor: '#EC5B13',
                                color: 'white',
                                padding: '8px 20px',
                                borderRadius: '40px',
                                border: 'none',
                                fontSize: '14px',
                                fontWeight: '500',
                                cursor: 'pointer'
                            }}>
                                Registrarse
                            </button>
                        </Link>
                    </div>
                )}
            </div>
        </header>
    )
}

export default Header