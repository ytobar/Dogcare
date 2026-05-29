// src/PAGINAS/Veterinario/CitasPendientes.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { vetApi } from '../../utils/api'

const CitasPendientes = () => {
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)
    const [citas, setCitas] = useState([])
    const [error, setError] = useState('')
    const [filtro, setFiltro] = useState('todas') // todas, hoy, semana, mes

    useEffect(() => {
        const loadCitas = async () => {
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

            await cargarTodasLasCitas()
        }

        loadCitas()
    }, [])

    const cargarTodasLasCitas = async () => {
        setLoading(true)
        setError('')

        try {
            // Obtener fecha de inicio (hace 30 días) y fecha fin (60 días adelante)
            const fechaInicio = new Date()
            fechaInicio.setDate(fechaInicio.getDate() - 30)
            const fechaFin = new Date()
            fechaFin.setDate(fechaFin.getDate() + 60)

            const fechaInicioStr = fechaInicio.toISOString().split('T')[0]
            const fechaFinStr = fechaFin.toISOString().split('T')[0]

            const response = await vetApi.get(`/citas?fecha_inicio=${fechaInicioStr}&fecha_fin=${fechaFinStr}`)

            if (response.success && response.citas) {
                // Filtrar solo citas pendientes (no completadas ni canceladas)
                const pendientes = response.citas.filter(c =>
                    c.estado !== 'completada' && c.estado !== 'cancelada'
                )
                setCitas(pendientes)
                console.log(`✅ Cargadas ${pendientes.length} citas pendientes`)
            } else {
                setCitas([])
            }
        } catch (error) {
            console.error('❌ Error cargando citas:', error)
            setError('Error al cargar las citas')
            setCitas([])
        } finally {
            setLoading(false)
        }
    }

    const filtrarCitas = () => {
        const hoy = new Date().toISOString().split('T')[0]
        const semana = new Date()
        semana.setDate(semana.getDate() + 7)
        const semanaStr = semana.toISOString().split('T')[0]
        const mes = new Date()
        mes.setDate(mes.getDate() + 30)
        const mesStr = mes.toISOString().split('T')[0]

        switch (filtro) {
            case 'hoy':
                return citas.filter(c => c.fecha === hoy)
            case 'semana':
                return citas.filter(c => c.fecha >= hoy && c.fecha <= semanaStr)
            case 'mes':
                return citas.filter(c => c.fecha >= hoy && c.fecha <= mesStr)
            default:
                return citas
        }
    }

    const citasFiltradas = filtrarCitas()

    const formatearFecha = (fechaStr) => {
        const fecha = new Date(fechaStr)
        const hoy = new Date().toISOString().split('T')[0]
        const manana = new Date()
        manana.setDate(manana.getDate() + 1)
        const mananaStr = manana.toISOString().split('T')[0]

        if (fechaStr === hoy) return 'Hoy'
        if (fechaStr === mananaStr) return 'Mañana'

        return fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
    }

    const agruparPorFecha = () => {
        const agrupadas = {}
        citasFiltradas.forEach(cita => {
            if (!agrupadas[cita.fecha]) {
                agrupadas[cita.fecha] = []
            }
            agrupadas[cita.fecha].push(cita)
        })

        // Ordenar fechas
        const fechasOrdenadas = Object.keys(agrupadas).sort()
        return { agrupadas, fechasOrdenadas }
    }

    const { agrupadas, fechasOrdenadas } = agruparPorFecha()

    if (loading) {
        return (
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
                    <p>Cargando citas pendientes...</p>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
            </div>
        )
    }

    return (
        <>
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>⏳ Citas Pendientes</h1>
                <p style={{ fontSize: '16px', color: '#666666' }}>Todas las citas que necesitan ser atendidas</p>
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

            {/* Filtros */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
                {[
                    { id: 'todas', label: '📋 Todas', count: citas.length },
                    { id: 'hoy', label: '📅 Hoy', count: citas.filter(c => c.fecha === new Date().toISOString().split('T')[0]).length },
                    {
                        id: 'semana', label: '📆 Esta semana', count: (() => {
                            const hoy = new Date().toISOString().split('T')[0]
                            const semana = new Date()
                            semana.setDate(semana.getDate() + 7)
                            const semanaStr = semana.toISOString().split('T')[0]
                            return citas.filter(c => c.fecha >= hoy && c.fecha <= semanaStr).length
                        })()
                    },
                    {
                        id: 'mes', label: '🗓️ Este mes', count: (() => {
                            const hoy = new Date().toISOString().split('T')[0]
                            const mes = new Date()
                            mes.setDate(mes.getDate() + 30)
                            const mesStr = mes.toISOString().split('T')[0]
                            return citas.filter(c => c.fecha >= hoy && c.fecha <= mesStr).length
                        })()
                    }
                ].map(f => (
                    <button
                        key={f.id}
                        onClick={() => setFiltro(f.id)}
                        style={{
                            padding: '10px 20px',
                            borderRadius: '40px',
                            background: filtro === f.id ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : 'white',
                            border: filtro === f.id ? 'none' : '1px solid #E0E0E0',
                            color: filtro === f.id ? 'white' : '#666',
                            cursor: 'pointer',
                            fontWeight: filtro === f.id ? '600' : '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        {f.label}
                        <span style={{
                            background: filtro === f.id ? 'rgba(255,255,255,0.2)' : '#FEF3E8',
                            padding: '2px 8px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            color: filtro === f.id ? 'white' : '#EC5B13'
                        }}>
                            {f.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Lista de citas */}
            {citasFiltradas.length === 0 ? (
                <div style={{ background: 'white', borderRadius: '28px', padding: '80px 20px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                    <span style={{ fontSize: '64px' }}>✅</span>
                    <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>No hay citas pendientes</p>
                    <p style={{ fontSize: '14px', color: '#999' }}>Todas las citas han sido atendidas</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {fechasOrdenadas.map(fecha => (
                        <div key={fecha} style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                            <div style={{ padding: '12px 20px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0' }}>
                                <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span>📅</span> {formatearFecha(fecha)}
                                    <span style={{ fontSize: '12px', color: '#EC5B13', marginLeft: '8px' }}>({agrupadas[fecha].length} {agrupadas[fecha].length === 1 ? 'cita' : 'citas'})</span>
                                </h3>
                            </div>
                            <div style={{ padding: '16px' }}>
                                {agrupadas[fecha].map(cita => (
                                    <div
                                        key={cita.id}
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            flexWrap: 'wrap',
                                            gap: '16px',
                                            padding: '16px',
                                            marginBottom: '12px',
                                            background: cita.estado === 'urgencia' ? '#FFF5F5' : '#F9F9F9',
                                            borderRadius: '20px',
                                            borderLeft: `4px solid ${cita.estado === 'urgencia' ? '#F44336' : '#EC5B13'}`
                                        }}
                                    >
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '6px' }}>
                                                <h4 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>{cita.mascota}</h4>
                                                {cita.estado === 'urgencia' && (
                                                    <span style={{ background: '#F44336', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '10px' }}>Urgencia</span>
                                                )}
                                                <span style={{ background: '#FEF3E8', color: '#EC5B13', padding: '2px 8px', borderRadius: '12px', fontSize: '10px' }}>
                                                    ⏰ {cita.hora}
                                                </span>
                                            </div>
                                            <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>
                                                <strong>Dueño:</strong> {cita.cliente}
                                            </p>
                                            {cita.telefono && (
                                                <p style={{ fontSize: '12px', color: '#999', margin: '2px 0 0 0' }}>
                                                    📞 {cita.telefono}
                                                </p>
                                            )}
                                            {cita.notas && (
                                                <p style={{ fontSize: '12px', color: '#999', margin: '4px 0 0 0' }}>
                                                    📝 {cita.notas}
                                                </p>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => navigate(`/veterinario/nuevo-diagnostico/${cita.mascotaId}`, { state: { citaId: cita.id } })}
                                            style={{
                                                padding: '10px 24px',
                                                borderRadius: '30px',
                                                border: 'none',
                                                background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                                                color: 'white',
                                                cursor: 'pointer',
                                                fontWeight: '500',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}
                                        >
                                            🩺 Atender
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    )
}

export default CitasPendientes