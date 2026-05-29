// src/PAGINAS/Veterinario/DashboardVeterinario.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api, { vetApi } from '../../utils/api'

const DashboardVeterinario = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [periodo, setPeriodo] = useState('semana')
  const [stats, setStats] = useState({
    pacientes: 0,
    citasHoy: 0,
    citasSemana: 0,
    diagnosticosMes: 0,
    gananciaMes: 0,
    crecimientoPacientes: 0,
    crecimientoIngresos: 0
  })
  const [citasHoy, setCitasHoy] = useState([])
  const [pacientesRecientes, setPacientesRecientes] = useState([])
  const [proximasCitas, setProximasCitas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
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
      await cargarDatosVeterinario()
    }

    loadDashboard()
  }, [periodo])

  const cargarDatosVeterinario = async () => {
    setLoading(true)
    setError('')

    try {
      console.log('🔄 Cargando dashboard para veterinario...')
      const response = await vetApi.get(`/dashboard?periodo=${periodo}`)

      console.log('📡 Respuesta del backend:', response)

      if (response.success && response.data) {
        // ✅ Usar datos REALES del backend
        setStats({
          pacientes: response.data.pacientes || 0,
          citasHoy: response.data.citas_hoy || 0,
          citasSemana: response.data.citas_semana || 0,
          diagnosticosMes: response.data.diagnosticos_mes || 0,
          gananciaMes: response.data.ganancia_mes || 0,
          crecimientoPacientes: response.data.crecimiento_pacientes || 0,
          crecimientoIngresos: response.data.crecimiento_ingresos || 0
        })

        setCitasHoy(response.data.citas_hoy_list || [])
        setPacientesRecientes(response.data.pacientes_recientes || [])
        setProximasCitas(response.data.proximas_citas || [])

        console.log('✅ Dashboard cargado correctamente')
        console.log(`📅 Citas de hoy: ${response.data.citas_hoy_list?.length || 0}`)

        // Mostrar las citas con sus IDs para depuración
        if (response.data.citas_hoy_list && response.data.citas_hoy_list.length > 0) {
          response.data.citas_hoy_list.forEach(cita => {
            console.log(`   Cita: ${cita.mascota} | ID cita: ${cita.id} | Mascota ID: ${cita.mascotaId || 'no tiene'}`)
          })
        }
      } else {
        console.warn('⚠️ Backend respondió pero sin datos')
        setError('No se pudieron cargar los datos del servidor')

        setStats({
          pacientes: 0,
          citasHoy: 0,
          citasSemana: 0,
          diagnosticosMes: 0,
          gananciaMes: 0,
          crecimientoPacientes: 0,
          crecimientoIngresos: 0
        })
        setCitasHoy([])
        setPacientesRecientes([])
        setProximasCitas([])
      }
    } catch (error) {
      console.error('❌ Error cargando dashboard:', error)
      setError('Error al conectar con el servidor. Por favor, intenta nuevamente.')

      setStats({
        pacientes: 0,
        citasHoy: 0,
        citasSemana: 0,
        diagnosticosMes: 0,
        gananciaMes: 0,
        crecimientoPacientes: 0,
        crecimientoIngresos: 0
      })
      setCitasHoy([])
      setPacientesRecientes([])
      setProximasCitas([])
    } finally {
      setLoading(false)
    }
  }

  const getNombreVeterinario = () => {
    if (user) return user.name?.split(' ')[0] || 'Dr. Veterinario'
    return 'Dr. Veterinario'
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(price || 0)
  }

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
          <p>Cargando dashboard...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  return (
    <div style={{ paddingBottom: '40px' }}>
      {/* Header con saludo personalizado */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>
              ¡Bienvenido, {getNombreVeterinario()}! 👋
            </h1>
            <p style={{ fontSize: '16px', color: '#666666' }}>
              {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={() => setPeriodo('semana')}
              style={{
                padding: '8px 20px',
                borderRadius: '30px',
                border: 'none',
                background: periodo === 'semana' ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F0F0F0',
                color: periodo === 'semana' ? 'white' : '#666',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Semana
            </button>
            <button
              onClick={() => setPeriodo('mes')}
              style={{
                padding: '8px 20px',
                borderRadius: '30px',
                border: 'none',
                background: periodo === 'mes' ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F0F0F0',
                color: periodo === 'mes' ? 'white' : '#666',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Mes
            </button>
            <button
              onClick={() => setPeriodo('anio')}
              style={{
                padding: '8px 20px',
                borderRadius: '30px',
                border: 'none',
                background: periodo === 'anio' ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#F0F0F0',
                color: periodo === 'anio' ? 'white' : '#666',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Año
            </button>
          </div>
        </div>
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
          <button
            onClick={cargarDatosVeterinario}
            style={{
              marginLeft: '12px',
              padding: '4px 12px',
              background: '#C62828',
              color: 'white',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer'
            }}
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Tarjetas de estadísticas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '24px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #EC5B13' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: '#FEF3E8', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '24px' }}>🐕</span>
            </div>
            <span style={{ fontSize: '12px', color: '#4CAF50', background: '#E8F5E9', padding: '4px 8px', borderRadius: '20px' }}>↑ {stats.crecimientoPacientes}%</span>
          </div>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#EC5B13', margin: 0 }}>{stats.pacientes}</p>
          <p style={{ fontSize: '14px', color: '#666', margin: '4px 0 0 0' }}>Pacientes activos</p>
        </div>

        <div style={{ background: 'white', borderRadius: '24px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #2196F3' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: '#E3F2FD', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '24px' }}>📅</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <p style={{ fontSize: '28px', fontWeight: '800', color: '#2196F3', margin: 0 }}>{stats.citasHoy}</p>
            <p style={{ fontSize: '14px', color: '#666' }}>hoy</p>
          </div>
          <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>{stats.citasSemana} citas esta semana</p>
        </div>

        <div style={{ background: 'white', borderRadius: '24px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #4CAF50' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: '#E8F5E9', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '24px' }}>📋</span>
            </div>
          </div>
          <p style={{ fontSize: '28px', fontWeight: '800', color: '#4CAF50', margin: 0 }}>{stats.diagnosticosMes}</p>
          <p style={{ fontSize: '14px', color: '#666', margin: '4px 0 0 0' }}>Diagnósticos registrados</p>
        </div>

        <div style={{ background: 'white', borderRadius: '24px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '4px solid #FF9800' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: '#FFF3E0', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '24px' }}>💰</span>
            </div>
            <span style={{ fontSize: '12px', color: '#4CAF50', background: '#E8F5E9', padding: '4px 8px', borderRadius: '20px' }}>↑ {stats.crecimientoIngresos}%</span>
          </div>
          <p style={{ fontSize: '24px', fontWeight: '800', color: '#FF9800', margin: 0 }}>{formatCOP(stats.gananciaMes)}</p>
          <p style={{ fontSize: '14px', color: '#666', margin: '4px 0 0 0' }}>Ingresos del mes</p>
        </div>
      </div>

      {/* Sección principal - Dos columnas */}
      <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
        {/* Columna izquierda - Citas del día */}
        <div style={{ flex: 2, minWidth: '300px', background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <div style={{ padding: '20px 24px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>📅 Citas de hoy</h2>
              <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>{citasHoy.length} citas programadas</p>
            </div>
            <Link to="/veterinario/agenda" style={{ color: '#EC5B13', fontSize: '13px', textDecoration: 'none', fontWeight: '500' }}>Ver agenda completa →</Link>
          </div>
          <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
            {citasHoy.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <span style={{ fontSize: '48px' }}>📅</span>
                <p style={{ fontSize: '16px', color: '#666', marginTop: '16px' }}>No hay citas programadas para hoy</p>
                <button onClick={() => navigate('/veterinario/agenda')} style={{ marginTop: '12px', padding: '8px 20px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer' }}>Ver agenda</button>
              </div>
            ) : (
              citasHoy.map((cita, idx) => {
                // ✅ OBTENER EL ID CORRECTO DE LA MASCOTA
                const mascotaId = cita.mascotaId || cita.pet_id || cita.id
                console.log(`🔍 Cita: ${cita.mascota} | Mascota ID: ${mascotaId}`)

                return (
                  <div key={cita.id} style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid #F0F0F0', transition: 'all 0.2s', background: idx % 2 === 0 ? 'white' : '#FAFAFA' }}>
                    <div style={{ minWidth: '80px' }}>
                      <div style={{ background: cita.estado === 'urgencia' ? '#FFEBEE' : '#FEF3E8', padding: '8px 12px', borderRadius: '12px', textAlign: 'center' }}>
                        <p style={{ fontSize: '16px', fontWeight: '700', color: cita.estado === 'urgencia' ? '#F44336' : '#EC5B13', margin: 0 }}>{cita.hora}</p>
                      </div>
                    </div>
                    <div style={{ flex: 1, marginLeft: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>{cita.mascota}</h3>
                        {cita.estado === 'urgencia' && (
                          <span style={{ background: '#F44336', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '10px' }}>Urgencia</span>
                        )}
                      </div>
                      <p style={{ fontSize: '13px', color: '#666', margin: '4px 0 0 0' }}>{cita.dueno} • {cita.tipo}</p>
                    </div>
                    {/* ✅ BOTÓN ATENDER CORREGIDO - Usa mascotaId correcto */}
                    <button
                      onClick={() => {
                        console.log(`🖱️ Atendiendo mascota ID: ${mascotaId}`)
                        navigate(`/veterinario/perfil-mascota/${mascotaId}`)
                      }}
                      style={{ background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', border: 'none', padding: '8px 20px', borderRadius: '30px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}
                    >
                      Atender
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Columna derecha */}
        <div style={{ flex: 1.5, minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Pacientes recientes */}
          <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
            <div style={{ padding: '16px 20px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>🕒 Pacientes recientes</h2>
            </div>
            <div>
              {pacientesRecientes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <p style={{ fontSize: '13px', color: '#666' }}>No hay pacientes registrados</p>
                  <Link to="/veterinario/buscar-pacientes" style={{ fontSize: '12px', color: '#EC5B13', textDecoration: 'none' }}>Buscar pacientes →</Link>
                </div>
              ) : (
                pacientesRecientes.map(paciente => (
                  <div key={paciente.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', borderBottom: '1px solid #F0F0F0', cursor: 'pointer' }} onClick={() => navigate(`/veterinario/perfil-mascota/${paciente.id}`)}>
                    <div style={{ width: '44px', height: '44px', background: '#FEF3E8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: '24px' }}>🐕</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: '600', margin: 0 }}>{paciente.nombre}</p>
                      <p style={{ fontSize: '12px', color: '#666', margin: '2px 0 0 0' }}>{paciente.dueno}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '11px', color: '#EC5B13', margin: 0 }}>{paciente.fechaUltima}</p>
                      <p style={{ fontSize: '10px', color: '#999', margin: '2px 0 0 0' }}>{paciente.diagnostico}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid #F0F0F0', textAlign: 'center' }}>
              <button onClick={() => navigate('/veterinario/buscar-pacientes')} style={{ background: 'none', border: 'none', color: '#EC5B13', fontSize: '13px', cursor: 'pointer', fontWeight: '500' }}>Ver todos los pacientes →</button>
            </div>
          </div>

          {/* Próximas citas */}
          <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
            <div style={{ padding: '16px 20px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>⏰ Próximas citas</h2>
            </div>
            <div>
              {proximasCitas.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <p style={{ fontSize: '13px', color: '#666' }}>No hay citas programadas</p>
                </div>
              ) : (
                proximasCitas.map(cita => (
                  <div key={cita.id} style={{ padding: '14px 20px', borderBottom: '1px solid #F0F0F0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <p style={{ fontWeight: '600', margin: 0 }}>{cita.mascota}</p>
                      <span style={{ fontSize: '12px', color: '#EC5B13' }}>{cita.fecha} • {cita.hora}</span>
                    </div>
                    <p style={{ fontSize: '13px', color: '#666', margin: 0 }}>{cita.tipo}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div style={{ marginTop: '32px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>⚡ Acciones rápidas</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          <button onClick={() => navigate('/veterinario/agenda')} style={{ padding: '16px', borderRadius: '20px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
            <span style={{ fontSize: '32px' }}>📅</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0' }}>Mi agenda</p>
          </button>
          <button onClick={() => navigate('/veterinario/buscar-pacientes')} style={{ padding: '16px', borderRadius: '20px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
            <span style={{ fontSize: '32px' }}>🔍</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0' }}>Buscar paciente</p>
          </button>
          <button onClick={() => navigate('/veterinario/gestion-guias')} style={{ padding: '16px', borderRadius: '20px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
            <span style={{ fontSize: '32px' }}>📚</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0' }}>Gestionar guías</p>
          </button>
          <button onClick={() => navigate('/veterinario/estadisticas')} style={{ padding: '16px', borderRadius: '20px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}>
            <span style={{ fontSize: '32px' }}>📊</span>
            <p style={{ fontWeight: '600', margin: '8px 0 0 0' }}>Ver estadísticas</p>
          </button>
        </div>
      </div>
    </div>
  )
}

export default DashboardVeterinario