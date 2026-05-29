// src/PAGINAS/Administrador/BandejaMensajes.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const BandejaMensajes = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('recibidos')
  const [mensajes, setMensajes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [mensajeSeleccionado, setMensajeSeleccionado] = useState(null)
  const [nuevoMensaje, setNuevoMensaje] = useState({
    destinatario_id: '',
    destinatario_nombre: '',
    destinatario_email: '',
    asunto: '',
    mensaje: '',
    rol: 'cliente'
  })
  const [respuesta, setRespuesta] = useState('')
  const [showRespuestaModal, setShowRespuestaModal] = useState(false)
  const [envioLoading, setEnvioLoading] = useState(false)
  const [usuarios, setUsuarios] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showUsuariosList, setShowUsuariosList] = useState(false)

  useEffect(() => {
    const loadMensajes = async () => {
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

      await cargarMensajes()
    }

    loadMensajes()
  }, [activeTab])

  const cargarMensajes = async () => {
    setLoading(true)
    setError('')

    try {
      const tipo = activeTab === 'recibidos' ? 'recibidos' : 'enviados'
      const response = await api.get(`/users/mensajes?tipo=${tipo}`)

      console.log('📬 Mensajes recibidos:', response)

      if (response.success && response.data) {
        setMensajes(response.data.mensajes || [])
      } else {
        setMensajes([])
      }
    } catch (error) {
      console.error('Error cargando mensajes:', error)
      setError('No se pudieron cargar los mensajes')
      setMensajes([])
    } finally {
      setLoading(false)
    }
  }

  const buscarUsuarios = async (search) => {
    if (search.length < 2) {
      setUsuarios([])
      return
    }

    try {
      const response = await api.get(`/users/usuarios-para-mensaje?search=${encodeURIComponent(search)}`)
      if (response.success && response.data) {
        setUsuarios(response.data)
        setShowUsuariosList(true)
      }
    } catch (error) {
      console.error('Error buscando usuarios:', error)
    }
  }

  const seleccionarUsuario = (usuario) => {
    setNuevoMensaje({
      ...nuevoMensaje,
      destinatario_id: usuario.id,
      destinatario_nombre: usuario.nombre,
      destinatario_email: usuario.email,
      rol: usuario.rol
    })
    setSearchTerm(usuario.nombre)
    setShowUsuariosList(false)
  }

  const marcarLeido = async (id) => {
    try {
      // La API maneja automáticamente el marcado como leído al ver el detalle
      setMensajes(mensajes.map(m => m.id === id ? { ...m, leido: true } : m))
    } catch (error) {
      console.error('Error marcando como leído:', error)
    }
  }

  const verDetalle = async (mensaje) => {
    try {
      // Obtener detalle del mensaje (esto lo marca como leído automáticamente)
      const response = await api.get(`/users/mensajes/${mensaje.id}`)
      if (response.success && response.data) {
        setMensajeSeleccionado(response.data)
        if (!mensaje.leido) {
          await cargarMensajes() // Recargar para actualizar el estado de leído
        }
      }
    } catch (error) {
      console.error('Error obteniendo detalle:', error)
      // Fallback con datos del mensaje
      setMensajeSeleccionado(mensaje)
    }
    setShowModal(true)
  }

  const enviarRespuesta = async () => {
    if (!respuesta.trim()) {
      alert('Por favor escribe una respuesta')
      return
    }

    setEnvioLoading(true)
    try {
      const response = await api.post('/users/mensajes', {
        destinatario_id: mensajeSeleccionado.remitente?.id,
        asunto: `RE: ${mensajeSeleccionado.asunto}`,
        mensaje: respuesta
      })

      if (response.success) {
        alert('Respuesta enviada exitosamente')
        setShowRespuestaModal(false)
        setRespuesta('')
        await cargarMensajes()
      } else {
        alert(response.error || 'Error al enviar la respuesta')
      }
    } catch (error) {
      console.error('Error enviando respuesta:', error)
      alert('Error al enviar la respuesta')
    } finally {
      setEnvioLoading(false)
    }
  }

  const enviarNuevoMensaje = async () => {
    if (!nuevoMensaje.destinatario_id || !nuevoMensaje.asunto || !nuevoMensaje.mensaje) {
      alert('Por favor completa todos los campos')
      return
    }

    setEnvioLoading(true)
    try {
      const response = await api.post('/users/mensajes', {
        destinatario_id: nuevoMensaje.destinatario_id,
        asunto: nuevoMensaje.asunto,
        mensaje: nuevoMensaje.mensaje
      })

      if (response.success) {
        alert('Mensaje enviado exitosamente')
        setNuevoMensaje({
          destinatario_id: '',
          destinatario_nombre: '',
          destinatario_email: '',
          asunto: '',
          mensaje: '',
          rol: 'cliente'
        })
        setSearchTerm('')
        setShowModal(false)
        await cargarMensajes()
      } else {
        alert(response.error || 'Error al enviar el mensaje')
      }
    } catch (error) {
      console.error('Error enviando mensaje:', error)
      alert('Error al enviar el mensaje')
    } finally {
      setEnvioLoading(false)
    }
  }

  const getRolIcon = (rol) => {
    const icons = {
      cliente: '🐕',
      veterinario: '🩺',
      cuidador: '🧹',
      admin: '👑'
    }
    return icons[rol] || '📧'
  }

  const getRolColor = (rol) => {
    const colors = {
      cliente: '#4CAF50',
      veterinario: '#2196F3',
      cuidador: '#FF9800',
      admin: '#9C27B0'
    }
    return colors[rol] || '#666'
  }

  const formatFecha = (fecha) => {
    if (!fecha) return 'Fecha no disponible'
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const noLeidos = mensajes.filter(m => !m.leido).length

  if (loading) {
    return (
      <>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Bandeja de Mensajes</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Gestiona los mensajes de usuarios</p>
        </div>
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
            <p>Cargando mensajes...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Bandeja de Mensajes</h1>
        <p style={{ fontSize: '16px', color: '#666666' }}>Gestiona los mensajes de usuarios</p>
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

      <div style={{ display: 'flex', gap: '16px', borderBottom: '2px solid #F0F0F0', marginBottom: '24px' }}>
        <button
          onClick={() => setActiveTab('recibidos')}
          style={{
            padding: '12px 24px',
            background: 'none',
            border: 'none',
            fontSize: '16px',
            fontWeight: activeTab === 'recibidos' ? '600' : '500',
            color: activeTab === 'recibidos' ? '#EC5B13' : '#666',
            cursor: 'pointer',
            position: 'relative'
          }}
        >
          📥 Recibidos
          {noLeidos > 0 && (
            <span style={{
              background: '#EC5B13',
              color: 'white',
              padding: '2px 8px',
              borderRadius: '20px',
              fontSize: '11px',
              marginLeft: '8px'
            }}>
              {noLeidos}
            </span>
          )}
          {activeTab === 'recibidos' && (
            <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#EC5B13' }} />
          )}
        </button>
        <button
          onClick={() => setActiveTab('enviados')}
          style={{
            padding: '12px 24px',
            background: 'none',
            border: 'none',
            fontSize: '16px',
            fontWeight: activeTab === 'enviados' ? '600' : '500',
            color: activeTab === 'enviados' ? '#EC5B13' : '#666',
            cursor: 'pointer',
            position: 'relative'
          }}
        >
          📤 Enviados
          {activeTab === 'enviados' && (
            <div style={{ position: 'absolute', bottom: '-2px', left: 0, right: 0, height: '2px', backgroundColor: '#EC5B13' }} />
          )}
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <div style={{ padding: '16px 20px', background: '#FEF3E8', borderBottom: '1px solid #F0F0F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <span><strong>{mensajes.length}</strong> mensajes en total</span>
          <button
            onClick={() => { setShowModal(true); setMensajeSeleccionado(null); setSearchTerm(''); setUsuarios([]) }}
            style={{
              padding: '6px 16px',
              borderRadius: '20px',
              border: '1px solid #EC5B13',
              background: 'transparent',
              color: '#EC5B13',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            + Nuevo mensaje
          </button>
        </div>

        {mensajes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <span style={{ fontSize: '48px' }}>📭</span>
            <p style={{ marginTop: '12px', color: '#666' }}>No hay mensajes en esta bandeja</p>
          </div>
        ) : (
          mensajes.map(msg => (
            <div
              key={msg.id}
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #F0F0F0',
                background: !msg.leido ? '#FEF3E8' : 'white',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onClick={() => verDetalle(msg)}
              onMouseEnter={(e) => e.currentTarget.style.background = '#FAFAFA'}
              onMouseLeave={(e) => e.currentTarget.style.background = !msg.leido ? '#FEF3E8' : 'white'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '18px' }}>{getRolIcon(msg.remitente?.rol || 'cliente')}</span>
                  <span style={{ fontWeight: '600' }}>{msg.remitente?.nombre || 'Usuario'}</span>
                  {!msg.leido && (
                    <span style={{ background: '#EC5B13', width: '8px', height: '8px', borderRadius: '50%', display: 'inline-block' }} />
                  )}
                </div>
                <span style={{ fontSize: '12px', color: '#999' }}>{formatFecha(msg.fecha)}</span>
              </div>
              <p style={{ marginTop: '8px', fontSize: '14px', color: '#666' }}>{msg.asunto}</p>
            </div>
          ))
        )}
      </div>

      {/* Modal de detalle de mensaje */}
      {showModal && mensajeSeleccionado && (
        <>
          <div
            onClick={() => setShowModal(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(2px)',
              zIndex: 999
            }}
          />
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '500px',
            maxHeight: '80vh',
            backgroundColor: 'white',
            borderRadius: '24px',
            zIndex: 1000,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '20px 24px',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>{mensajeSeleccionado.asunto}</h3>
              <button
                onClick={() => setShowModal(false)}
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
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <p style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>De: {mensajeSeleccionado.remitente?.nombre || 'Usuario'} ({mensajeSeleccionado.remitente?.email || ''})</p>
                <p style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Para: {mensajeSeleccionado.destinatario?.nombre || 'Administrador'}</p>
                <p style={{ fontSize: '12px', color: '#999' }}>Fecha: {formatFecha(mensajeSeleccionado.fecha)}</p>
              </div>
              <div style={{
                padding: '16px',
                background: '#F9F9F9',
                borderRadius: '16px',
                marginBottom: '20px'
              }}>
                <p style={{ fontSize: '14px', color: '#333', lineHeight: '1.5', margin: 0 }}>
                  {mensajeSeleccionado.mensaje || 'Sin contenido adicional'}
                </p>
              </div>
            </div>
            <div style={{ padding: '16px 20px', borderTop: '1px solid #F0F0F0', display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setShowModal(false)}
                style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}
              >
                Cerrar
              </button>
              <button
                onClick={() => { setShowModal(false); setShowRespuestaModal(true) }}
                style={{ flex: 1, padding: '12px', borderRadius: '40px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer', fontWeight: '500' }}
              >
                ✉️ Responder
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modal de respuesta */}
      {showRespuestaModal && mensajeSeleccionado && (
        <>
          <div
            onClick={() => setShowRespuestaModal(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(2px)',
              zIndex: 999
            }}
          />
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '500px',
            backgroundColor: 'white',
            borderRadius: '24px',
            zIndex: 1000,
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '20px 24px',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>Responder mensaje</h3>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Para:</label>
                <p style={{ padding: '10px', background: '#F5F5F5', borderRadius: '12px' }}>{mensajeSeleccionado.remitente?.nombre} ({mensajeSeleccionado.remitente?.email})</p>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Asunto:</label>
                <p style={{ padding: '10px', background: '#F5F5F5', borderRadius: '12px' }}>RE: {mensajeSeleccionado.asunto}</p>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Mensaje:</label>
                <textarea
                  rows="5"
                  value={respuesta}
                  onChange={(e) => setRespuesta(e.target.value)}
                  placeholder="Escribe tu respuesta aquí..."
                  style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  onClick={() => { setShowRespuestaModal(false); setRespuesta('') }}
                  style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}
                >
                  Cancelar
                </button>
                <button
                  onClick={enviarRespuesta}
                  disabled={envioLoading}
                  style={{ flex: 1, padding: '12px', borderRadius: '40px', border: 'none', background: '#4CAF50', color: 'white', cursor: envioLoading ? 'not-allowed' : 'pointer', fontWeight: '500', opacity: envioLoading ? 0.7 : 1 }}
                >
                  {envioLoading ? 'Enviando...' : 'Enviar respuesta'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal de nuevo mensaje */}
      {showModal && !mensajeSeleccionado && (
        <>
          <div
            onClick={() => setShowModal(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(2px)',
              zIndex: 999
            }}
          />
          <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '500px',
            backgroundColor: 'white',
            borderRadius: '24px',
            zIndex: 1000,
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '20px 24px',
              background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
              color: 'white'
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>Nuevo mensaje</h3>
            </div>
            <div style={{ padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Buscar destinatario *</label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    buscarUsuarios(e.target.value)
                  }}
                  placeholder="Escribe el nombre o email del usuario..."
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
                />
                {showUsuariosList && usuarios.length > 0 && (
                  <div style={{
                    border: '1px solid #E0E0E0',
                    borderRadius: '12px',
                    marginTop: '8px',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    background: 'white'
                  }}>
                    {usuarios.map(usuario => (
                      <div
                        key={usuario.id}
                        onClick={() => seleccionarUsuario(usuario)}
                        style={{
                          padding: '10px 12px',
                          cursor: 'pointer',
                          borderBottom: '1px solid #F0F0F0',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#F5F5F5'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                      >
                        <div>
                          <strong>{usuario.nombre}</strong>
                          <p style={{ fontSize: '12px', color: '#666', margin: 0 }}>{usuario.email}</p>
                        </div>
                        <span style={{ fontSize: '20px' }}>{getRolIcon(usuario.rol)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Asunto *</label>
                <input
                  type="text"
                  value={nuevoMensaje.asunto}
                  onChange={(e) => setNuevoMensaje({ ...nuevoMensaje, asunto: e.target.value })}
                  placeholder="Asunto del mensaje"
                  style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Mensaje *</label>
                <textarea
                  rows="5"
                  value={nuevoMensaje.mensaje}
                  onChange={(e) => setNuevoMensaje({ ...nuevoMensaje, mensaje: e.target.value })}
                  placeholder="Escribe tu mensaje aquí..."
                  style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #E0E0E0', resize: 'vertical' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  onClick={() => setShowModal(false)}
                  style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}
                >
                  Cancelar
                </button>
                <button
                  onClick={enviarNuevoMensaje}
                  disabled={envioLoading}
                  style={{ flex: 1, padding: '12px', borderRadius: '40px', border: 'none', background: '#EC5B13', color: 'white', cursor: envioLoading ? 'not-allowed' : 'pointer', fontWeight: '500', opacity: envioLoading ? 0.7 : 1 }}
                >
                  {envioLoading ? 'Enviando...' : 'Enviar mensaje'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default BandejaMensajes