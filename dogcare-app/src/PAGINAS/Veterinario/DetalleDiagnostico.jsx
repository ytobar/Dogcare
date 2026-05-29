// src/PAGINAS/Veterinario/DetalleDiagnostico.jsx
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const DetalleDiagnostico = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [diagnostico, setDiagnostico] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDiagnostico = async () => {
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

      await cargarDiagnostico()
    }

    loadDiagnostico()
  }, [id])

  const cargarDiagnostico = async () => {
    setLoading(true)
    setError('')

    try {
      // GET /api/diagnosticos/:id
      const response = await api.get(`/diagnosticos/${id}`)

      if (response.success && response.diagnostico) {
        setDiagnostico(response.diagnostico)
      } else {
        setError('Diagnóstico no encontrado')
      }
    } catch (error) {
      console.error('Error cargando diagnóstico:', error)
      setError(error.message || 'Error al cargar el diagnóstico')
    } finally {
      setLoading(false)
    }
  }

  const eliminarDiagnostico = async () => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este diagnóstico? Esta acción no se puede deshacer.')) {
      try {
        const response = await api.delete(`/diagnosticos/${id}`)

        if (response.success) {
          alert('Diagnóstico eliminado exitosamente')
          navigate(-1)
        } else {
          alert(response.error || 'Error al eliminar el diagnóstico')
        }
      } catch (error) {
        console.error('Error eliminando diagnóstico:', error)
        alert(error.message || 'Error al eliminar el diagnóstico')
      }
    }
  }

  const formatFecha = (fecha) => {
    if (!fecha) return 'No disponible'
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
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
          <p>Cargando diagnóstico...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    )
  }

  if (error || !diagnostico) {
    return (
      <>
        <button onClick={() => navigate(-1)} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '24px' }}>
          <span style={{ fontSize: '64px' }}>❌</span>
          <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>{error || 'Diagnóstico no encontrado'}</p>
          <button onClick={() => navigate(-1)} style={{ marginTop: '16px', padding: '10px 24px', borderRadius: '30px', background: '#EC5B13', color: 'white', border: 'none', cursor: 'pointer' }}>Volver</button>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate(-1)} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Detalle del Diagnóstico</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Información completa del diagnóstico médico</p>
      </div>

      <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid #F0F0F0', background: '#FEF3E8' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '12px', color: '#EC5B13', fontWeight: '500' }}>Diagnóstico #{diagnostico.id}</span>
              <h2 style={{ fontSize: '24px', fontWeight: '700', margin: '4px 0 0 0' }}>{diagnostico.tipo || 'Consulta general'}</h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '14px', margin: 0 }}><strong>Fecha:</strong> {formatFecha(diagnostico.fecha)}</p>
              <p style={{ fontSize: '14px', margin: '4px 0 0 0' }}><strong>Veterinario:</strong> {diagnostico.veterinario}</p>
            </div>
          </div>
        </div>

        <div style={{ padding: '24px' }}>
          <div style={{ display: 'grid', gap: '24px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>🐕 Información del paciente</h3>
              <div style={{ background: '#F9F9F9', padding: '16px', borderRadius: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontSize: '12px', color: '#999' }}>Mascota</span>
                  <p style={{ fontWeight: '600', margin: 0 }}>{diagnostico.mascota || 'No especificada'}</p>
                </div>
                <div>
                  <span style={{ fontSize: '12px', color: '#999' }}>Dueño</span>
                  <p style={{ fontWeight: '600', margin: 0 }}>{diagnostico.dueno || 'No especificado'}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>📋 Diagnóstico</h3>
              <div style={{ background: '#F9F9F9', padding: '16px', borderRadius: '16px' }}>
                <p style={{ margin: 0, lineHeight: '1.5' }}>{diagnostico.diagnostico}</p>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>💊 Tratamiento</h3>
              <div style={{ background: '#F9F9F9', padding: '16px', borderRadius: '16px' }}>
                <p style={{ margin: 0, lineHeight: '1.5' }}>{diagnostico.tratamiento}</p>
              </div>
            </div>

            {diagnostico.medicamentos && diagnostico.medicamentos !== 'No aplica' && diagnostico.medicamentos !== '' && (
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>💊 Medicamentos</h3>
                <div style={{ background: '#F9F9F9', padding: '16px', borderRadius: '16px' }}>
                  <p style={{ margin: 0 }}>{diagnostico.medicamentos}</p>
                </div>
              </div>
            )}

            {diagnostico.proxima_revision && (
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>📅 Próxima revisión</h3>
                <div style={{ background: '#F9F9F9', padding: '16px', borderRadius: '16px' }}>
                  <p style={{ margin: 0, color: '#EC5B13', fontWeight: '500' }}>{formatFecha(diagnostico.proxima_revision)}</p>
                </div>
              </div>
            )}

            {diagnostico.notas && (
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>📝 Notas adicionales</h3>
                <div style={{ background: '#F9F9F9', padding: '16px', borderRadius: '16px' }}>
                  <p style={{ margin: 0, lineHeight: '1.5' }}>{diagnostico.notas}</p>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #F0F0F0' }}>
            <button
              onClick={() => navigate(`/veterinario/editar-diagnostico/${diagnostico.id}`)}
              style={{ flex: 1, padding: '12px', borderRadius: '40px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer', fontWeight: '500' }}
            >
              ✏️ Editar diagnóstico
            </button>
            <button
              onClick={eliminarDiagnostico}
              style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #F44336', background: 'transparent', color: '#F44336', cursor: 'pointer', fontWeight: '500' }}
            >
              🗑️ Eliminar diagnóstico
            </button>
            <button
              onClick={() => window.print()}
              style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}
            >
              📄 Imprimir / PDF
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default DetalleDiagnostico