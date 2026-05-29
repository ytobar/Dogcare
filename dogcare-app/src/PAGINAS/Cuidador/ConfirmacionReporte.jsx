// src/PAGINAS/Cuidador/ConfirmacionReporte.jsx
import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const ConfirmacionReporte = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const actividad = location.state?.actividad

  return (
    <>
      <button onClick={() => navigate('/cuidador/dashboard')} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)', border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer', marginBottom: '20px', padding: '10px 20px', borderRadius: '30px' }}>
        <span>←</span> Volver al Dashboard
      </button>

      <div style={{ textAlign: 'center', maxWidth: '500px', margin: '0 auto', padding: '40px 20px' }}>
        <div style={{ width: '100px', height: '100px', background: 'linear-gradient(135deg, #4CAF50, #45A049)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto', boxShadow: '0 10px 30px rgba(76,175,80,0.3)' }}>
          <span style={{ fontSize: '56px' }}>✓</span>
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '12px' }}>¡Reporte enviado!</h1>
        <p style={{ fontSize: '16px', color: '#666666', marginBottom: '24px' }}>
          Tu actividad ha sido registrada exitosamente. El cliente recibirá una notificación.
        </p>

        {actividad && (
          <div style={{ background: '#F9F9F9', borderRadius: '20px', padding: '20px', textAlign: 'left', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>Resumen de la actividad:</h3>
            <p><strong>📝 Título:</strong> {actividad.titulo}</p>
            <p><strong>📅 Fecha:</strong> {actividad.fecha}</p>
            <p><strong>⏰ Horario:</strong> {actividad.horaInicio} - {actividad.horaFin}</p>
          </div>
        )}

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/cuidador/historial-actividades')} style={{ padding: '12px 24px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '500' }}>Ver historial</button>
          <button onClick={() => navigate('/cuidador/dashboard')} style={{ padding: '12px 24px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}>Volver al inicio</button>
        </div>
      </div>
    </>
  )
}

export default ConfirmacionReporte