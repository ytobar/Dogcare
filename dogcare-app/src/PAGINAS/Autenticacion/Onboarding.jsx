// src/PAGINAS/Autenticacion/Onboarding.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const Onboarding = () => {
    const navigate = useNavigate()
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [user, setUser] = useState(null)

    // Datos del formulario
    const [profileData, setProfileData] = useState({
        phone: '',
        address: '',
        city: '',
        avatar: null
    })

    // Preferencias
    const [preferences, setPreferences] = useState({
        emailNotifications: true,
        appointmentReminders: true,
        marketingEmails: false
    })

    // Verificar autenticación al cargar
    useEffect(() => {
        const currentUser = api.getCurrentUser()
        if (!currentUser) {
            navigate('/login')
            return
        }
        setUser(currentUser)
    }, [navigate])

    // Actualizar perfil en el backend
    const updateProfile = async () => {
        setLoading(true)
        try {
            // TODO: Conectar con endpoint de actualización de perfil
            // await api.put('/users/profile', profileData)

            console.log('Perfil actualizado:', profileData)
            console.log('Preferencias:', preferences)

            // Guardar en localStorage que ya completó onboarding
            localStorage.setItem('onboarding_completed', 'true')

            // Redirigir al dashboard según el rol
            const rol = user?.rol || user?.role
            const redirectPaths = {
                'cliente': '/cliente/dashboard',
                'veterinario': '/veterinario/dashboard',
                'cuidador': '/cuidador/dashboard',
                'admin': '/admin/dashboard'
            }
            navigate(redirectPaths[rol] || '/')
        } catch (error) {
            console.error('Error al actualizar perfil:', error)
            alert('Error al guardar los datos. Intenta nuevamente.')
        } finally {
            setLoading(false)
        }
    }

    const handleProfileChange = (e) => {
        setProfileData({
            ...profileData,
            [e.target.name]: e.target.value
        })
    }

    const handlePreferenceChange = (e) => {
        setPreferences({
            ...preferences,
            [e.target.name]: e.target.checked
        })
    }

    const nextStep = () => {
        setStep(step + 1)
    }

    const prevStep = () => {
        setStep(step - 1)
    }

    // Si no hay usuario, no mostrar nada
    if (!user) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <p>Cargando...</p>
            </div>
        )
    }

    // Paso 1: Bienvenida
    if (step === 1) {
        return (
            <div style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #EC5B13 0%, #F39C12 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '32px',
                    padding: '48px 40px',
                    maxWidth: '500px',
                    width: '90%',
                    textAlign: 'center',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)'
                }}>
                    <div style={{ fontSize: '64px', marginBottom: '20px' }}>
                        🐾
                    </div>
                    <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333', marginBottom: '16px' }}>
                        ¡Bienvenido a DogCare, {user.name || user.email}!
                    </h1>
                    <p style={{ fontSize: '16px', color: '#666', marginBottom: '32px', lineHeight: '1.6' }}>
                        Estamos felices de tenerte con nosotros. En unos pocos pasos podrás comenzar a cuidar a tu mejor amigo.
                    </p>

                    <div style={{ marginBottom: '32px' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
                            <div style={{ width: '40px', height: '4px', backgroundColor: '#EC5B13', borderRadius: '2px' }}></div>
                            <div style={{ width: '40px', height: '4px', backgroundColor: '#E0E0E0', borderRadius: '2px' }}></div>
                            <div style={{ width: '40px', height: '4px', backgroundColor: '#E0E0E0', borderRadius: '2px' }}></div>
                        </div>

                        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ width: '48px', height: '48px', backgroundColor: '#EC5B13', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                                    <span style={{ color: 'white', fontWeight: 'bold' }}>1</span>
                                </div>
                                <span style={{ fontSize: '12px', color: '#EC5B13', fontWeight: '500' }}>Perfil</span>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ width: '48px', height: '48px', backgroundColor: '#F5F5F5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                                    <span style={{ color: '#999', fontWeight: 'bold' }}>2</span>
                                </div>
                                <span style={{ fontSize: '12px', color: '#999' }}>Preferencias</span>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ width: '48px', height: '48px', backgroundColor: '#F5F5F5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                                    <span style={{ color: '#999', fontWeight: 'bold' }}>3</span>
                                </div>
                                <span style={{ fontSize: '12px', color: '#999' }}>Listo</span>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={nextStep}
                        style={{
                            width: '100%',
                            backgroundColor: '#EC5B13',
                            color: 'white',
                            padding: '14px',
                            borderRadius: '40px',
                            border: 'none',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#D44F0F'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#EC5B13'}
                    >
                        Comenzar
                    </button>
                </div>
            </div>
        )
    }

    // Paso 2: Completar perfil
    if (step === 2) {
        return (
            <div style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #EC5B13 0%, #F39C12 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '32px',
                    padding: '48px 40px',
                    maxWidth: '500px',
                    width: '90%',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)'
                }}>
                    <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#333', marginBottom: '8px' }}>
                        Completa tu perfil
                    </h1>
                    <p style={{ fontSize: '14px', color: '#666', marginBottom: '32px' }}>
                        Cuéntanos más sobre ti para mejorar tu experiencia
                    </p>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#333', marginBottom: '8px' }}>
                            Teléfono
                        </label>
                        <input
                            type="tel"
                            name="phone"
                            placeholder="+34 000 000 000"
                            value={profileData.phone}
                            onChange={handleProfileChange}
                            style={{
                                width: '100%',
                                padding: '14px 16px',
                                borderRadius: '12px',
                                border: '1px solid #E0E0E0',
                                fontSize: '16px'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#333', marginBottom: '8px' }}>
                            Dirección
                        </label>
                        <input
                            type="text"
                            name="address"
                            placeholder="Calle, número, ciudad"
                            value={profileData.address}
                            onChange={handleProfileChange}
                            style={{
                                width: '100%',
                                padding: '14px 16px',
                                borderRadius: '12px',
                                border: '1px solid #E0E0E0',
                                fontSize: '16px'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#333', marginBottom: '8px' }}>
                            Ciudad
                        </label>
                        <input
                            type="text"
                            name="city"
                            placeholder="Tu ciudad"
                            value={profileData.city}
                            onChange={handleProfileChange}
                            style={{
                                width: '100%',
                                padding: '14px 16px',
                                borderRadius: '12px',
                                border: '1px solid #E0E0E0',
                                fontSize: '16px'
                            }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            onClick={prevStep}
                            style={{
                                flex: 1,
                                backgroundColor: '#F5F5F5',
                                color: '#333',
                                padding: '14px',
                                borderRadius: '40px',
                                border: 'none',
                                fontSize: '16px',
                                fontWeight: '500',
                                cursor: 'pointer'
                            }}
                        >
                            Atrás
                        </button>
                        <button
                            onClick={nextStep}
                            style={{
                                flex: 1,
                                backgroundColor: '#EC5B13',
                                color: 'white',
                                padding: '14px',
                                borderRadius: '40px',
                                border: 'none',
                                fontSize: '16px',
                                fontWeight: '600',
                                cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#D44F0F'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#EC5B13'}
                        >
                            Continuar
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    // Paso 3: Preferencias
    if (step === 3) {
        return (
            <div style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #EC5B13 0%, #F39C12 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '32px',
                    padding: '48px 40px',
                    maxWidth: '500px',
                    width: '90%',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)'
                }}>
                    <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#333', marginBottom: '8px' }}>
                        Preferencias
                    </h1>
                    <p style={{ fontSize: '14px', color: '#666', marginBottom: '32px' }}>
                        Configura cómo quieres recibir notificaciones
                    </p>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                            <span style={{ fontSize: '16px', color: '#333' }}>📧 Notificaciones por email</span>
                            <input
                                type="checkbox"
                                name="emailNotifications"
                                checked={preferences.emailNotifications}
                                onChange={handlePreferenceChange}
                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                            />
                        </label>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                            <span style={{ fontSize: '16px', color: '#333' }}>📅 Recordatorios de citas</span>
                            <input
                                type="checkbox"
                                name="appointmentReminders"
                                checked={preferences.appointmentReminders}
                                onChange={handlePreferenceChange}
                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                            />
                        </label>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                            <span style={{ fontSize: '16px', color: '#333' }}>📢 Ofertas y promociones</span>
                            <input
                                type="checkbox"
                                name="marketingEmails"
                                checked={preferences.marketingEmails}
                                onChange={handlePreferenceChange}
                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                            />
                        </label>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            onClick={prevStep}
                            style={{
                                flex: 1,
                                backgroundColor: '#F5F5F5',
                                color: '#333',
                                padding: '14px',
                                borderRadius: '40px',
                                border: 'none',
                                fontSize: '16px',
                                fontWeight: '500',
                                cursor: 'pointer'
                            }}
                        >
                            Atrás
                        </button>
                        <button
                            onClick={updateProfile}
                            disabled={loading}
                            style={{
                                flex: 1,
                                backgroundColor: '#EC5B13',
                                color: 'white',
                                padding: '14px',
                                borderRadius: '40px',
                                border: 'none',
                                fontSize: '16px',
                                fontWeight: '600',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.7 : 1
                            }}
                        >
                            {loading ? 'Guardando...' : 'Finalizar'}
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return null
}

export default Onboarding