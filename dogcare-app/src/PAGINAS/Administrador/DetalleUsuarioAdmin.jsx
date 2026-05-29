// src/PAGINAS/Administrador/DetalleUsuarioAdmin.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const DetalleUsuarioAdmin = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [usuario, setUsuario] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadUserData = async () => {
            const userData = api.getCurrentUser()
            const userRole = api.getCurrentRole()

            if (!userData) {
                navigate('/login')
                return
            }

            if (userRole !== 'admin' && userRole !== 'administrador') {
                navigate('/')
                return
            }

            await cargarUsuario()
            setLoading(false)
        }

        loadUserData()
    }, [id])

    const cargarUsuario = async () => {
        try {
            // ✅ RUTA CORRECTA: /users/usuarios/:id
            const response = await api.get(`/users/usuarios/${id}`)

            console.log('📋 Respuesta usuario admin:', response)

            if (response.success && response.user) {
                setUsuario(response.user)
            } else {
                setError('Administrador no encontrado')
            }
        } catch (error) {
            console.error('Error cargando administrador:', error)
            setError(error.message || 'Error al cargar el administrador')
        }
    }

    const formatFecha = (fechaISO) => {
        if (!fechaISO) return 'Fecha no disponible'
        const fecha = new Date(fechaISO)
        return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    }

    if (loading) {
        return (
            <>
                <button onClick={() => navigate('/admin/gestion-usuarios')} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
                    border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
                    marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
                }}>
                    <span>←</span> Volver a Gestión de Usuarios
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
                        <p style={{ color: '#666' }}>Cargando datos del administrador...</p>
                        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                    </div>
                </div>
            </>
        )
    }

    if (error || !usuario) {
        return (
            <>
                <button onClick={() => navigate('/admin/gestion-usuarios')} style={{
                    display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
                    border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
                    marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
                }}>
                    <span>←</span> Volver a Gestión de Usuarios
                </button>
                <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '24px' }}>
                    <span style={{ fontSize: '64px' }}>❌</span>
                    <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error || 'Administrador no encontrado'}</p>
                    <button
                        onClick={() => navigate('/admin/gestion-usuarios')}
                        style={{
                            marginTop: '20px',
                            padding: '10px 24px',
                            background: '#EC5B13',
                            color: 'white',
                            border: 'none',
                            borderRadius: '30px',
                            cursor: 'pointer'
                        }}
                    >
                        Volver a gestión de usuarios
                    </button>
                </div>
            </>
        )
    }

    return (
        <>
            <button onClick={() => navigate('/admin/gestion-usuarios')} style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
                border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
                marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
            }}>
                <span>←</span> Volver a Gestión de Usuarios
            </button>

            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Detalle de Administrador</h1>
                <p style={{ fontSize: '14px', color: '#666666' }}>Información completa del administrador</p>
            </div>

            {/* Información del usuario */}
            <div style={{ background: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #EC5B13' }}>
                        <img
                            src={usuario.avatar || 'https://randomuser.me/api/portraits/men/60.jpg'}
                            alt={usuario.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => { e.target.src = 'https://randomuser.me/api/portraits/men/60.jpg' }}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>{usuario.name}</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                            <div>
                                <span style={{ fontSize: '12px', color: '#999' }}>Email</span>
                                <p style={{ fontWeight: '500' }}>{usuario.email}</p>
                            </div>
                            <div>
                                <span style={{ fontSize: '12px', color: '#999' }}>Teléfono</span>
                                <p style={{ fontWeight: '500' }}>{usuario.phone || 'No registrado'}</p>
                            </div>
                            <div>
                                <span style={{ fontSize: '12px', color: '#999' }}>Rol</span>
                                <p style={{ fontWeight: '500' }}>👑 Administrador</p>
                            </div>
                            <div>
                                <span style={{ fontSize: '12px', color: '#999' }}>Fecha registro</span>
                                <p style={{ fontWeight: '500' }}>{usuario.created_at ? formatFecha(usuario.created_at) : 'No disponible'}</p>
                            </div>
                            <div>
                                <span style={{ fontSize: '12px', color: '#999' }}>Verificado</span>
                                <p style={{ fontWeight: '500' }}>{usuario.is_verified ? '✅ Sí' : '❌ No'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Estadísticas (opcional) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginTop: '24px' }}>
                <div style={{ background: 'white', borderRadius: '24px', padding: '24px', textAlign: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                    <span style={{ fontSize: '40px' }}>👑</span>
                    <h3 style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0', color: '#EC5B13' }}>Administrador</h3>
                    <p style={{ fontSize: '14px', color: '#666' }}>Rol de administrador del sistema</p>
                </div>

                <div style={{ background: 'white', borderRadius: '24px', padding: '24px', textAlign: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                    <span style={{ fontSize: '40px' }}>⚙️</span>
                    <h3 style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0', color: '#EC5B13' }}>Acceso total</h3>
                    <p style={{ fontSize: '14px', color: '#666' }}>Tiene acceso a todas las secciones de administración</p>
                </div>

                <div style={{ background: 'white', borderRadius: '24px', padding: '24px', textAlign: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                    <span style={{ fontSize: '40px' }}>🛡️</span>
                    <h3 style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0', color: '#EC5B13' }}>Superusuario</h3>
                    <p style={{ fontSize: '14px', color: '#666' }}>Puede realizar todas las acciones del sistema</p>
                </div>
            </div>
        </>
    )
}

export default DetalleUsuarioAdmin