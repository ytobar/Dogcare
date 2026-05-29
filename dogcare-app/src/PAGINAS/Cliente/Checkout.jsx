// src/PAGINAS/Cliente/Checkout.jsx
import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const Checkout = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [cart, setCart] = useState([])
  const [step, setStep] = useState(1)
  const [cuponCode, setCuponCode] = useState('')
  const [descuento, setDescuento] = useState(0)
  const [envioGratis, setEnvioGratis] = useState(false)
  const [guardarDireccion, setGuardarDireccion] = useState(false)
  const [pedidoCompletado, setPedidoCompletado] = useState(false)
  const [showHelpPanel, setShowHelpPanel] = useState(false)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    direccion: '',
    ciudad: '',
    codigoPostal: '',
    barrio: '',
    instrucciones: '',
    telefono: '',
    metodoPago: 'tarjeta',
    nombreTarjeta: '',
    numeroTarjeta: '',
    fechaExpiracion: '',
    cvv: '',
    guardarTarjeta: false
  })

  useEffect(() => {
    const loadData = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }
      setUser(userData)

      // Cargar carrito del localStorage
      const storedCart = localStorage.getItem('dogcare_cart')
      if (storedCart && JSON.parse(storedCart).length > 0) {
        setCart(JSON.parse(storedCart))
      } else {
        navigate('/cliente/tienda')
      }

      // Cargar dirección guardada
      const savedAddress = localStorage.getItem('dogcare_shipping_address')
      if (savedAddress) {
        const address = JSON.parse(savedAddress)
        setFormData(prev => ({
          ...prev,
          direccion: address.direccion || '',
          ciudad: address.ciudad || '',
          codigoPostal: address.codigoPostal || '',
          barrio: address.barrio || '',
          telefono: userData.telefono || address.telefono || ''
        }))
      } else if (userData.telefono) {
        setFormData(prev => ({ ...prev, telefono: userData.telefono }))
      }
    }

    loadData()
  }, [navigate])

  const updateQuantity = (id, newCantidad) => {
    if (newCantidad < 1) {
      removeItem(id)
      return
    }
    const newCart = cart.map(item =>
      item.id === id ? { ...item, cantidad: newCantidad } : item
    )
    setCart(newCart)
    localStorage.setItem('dogcare_cart', JSON.stringify(newCart))
  }

  const removeItem = (id) => {
    const newCart = cart.filter(item => item.id !== id)
    setCart(newCart)
    localStorage.setItem('dogcare_cart', JSON.stringify(newCart))
    if (newCart.length === 0) {
      navigate('/cliente/tienda')
    }
  }

  const aplicarCupon = () => {
    // Por ahora, cupones simulados (luego se pueden conectar a backend)
    const cupones = {
      'DOGCARE10': { descuento: 0.10, mensaje: '🎉 10% de descuento aplicado', envioGratis: false },
      'BIENVENIDA20': { descuento: 0.20, mensaje: '🎉 20% de descuento aplicado', envioGratis: false },
      'ENVIOGRATIS': { descuento: 0, mensaje: '🚚 Envío gratis aplicado', envioGratis: true }
    }

    if (cupones[cuponCode.toUpperCase()]) {
      const cupon = cupones[cuponCode.toUpperCase()]
      setDescuento(cupon.descuento)
      setEnvioGratis(cupon.envioGratis)
      alert(cupon.mensaje)
      setCuponCode('')
    } else {
      alert('❌ Cupón no válido')
    }
  }

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (step < 3) {
      // Validaciones por paso
      if (step === 2) {
        if (!formData.direccion || !formData.ciudad || !formData.telefono) {
          alert('📝 Por favor completa todos los campos obligatorios de la dirección')
          return
        }
      }
      if (step === 3 && formData.metodoPago === 'tarjeta') {
        if (!formData.nombreTarjeta || !formData.numeroTarjeta || !formData.fechaExpiracion || !formData.cvv) {
          alert('💳 Por favor completa todos los datos de la tarjeta')
          return
        }
      }
      setStep(step + 1)
    } else {
      // Crear pedido en el backend
      setLoading(true)

      try {
        // Preparar items para el pedido
        const items = cart.map(item => ({
          product_id: item.id,
          quantity: item.cantidad,
          price: item.precioOferta || item.precio
        }))

        // Crear pedido en el backend
        const response = await api.post('/orders', { items })

        if (response.success) {
          // Guardar dirección si se seleccionó
          if (guardarDireccion) {
            localStorage.setItem('dogcare_shipping_address', JSON.stringify({
              direccion: formData.direccion,
              ciudad: formData.ciudad,
              codigoPostal: formData.codigoPostal,
              barrio: formData.barrio,
              instrucciones: formData.instrucciones,
              telefono: formData.telefono
            }))
          }

          // Limpiar carrito
          localStorage.removeItem('dogcare_cart')
          setPedidoCompletado(true)

          setTimeout(() => {
            navigate('/cliente/mis-pedidos')
          }, 3000)
        }
      } catch (error) {
        console.error('Error al crear pedido:', error)
        alert(error.message || 'Error al procesar el pedido. Intenta nuevamente.')
      } finally {
        setLoading(false)
      }
    }
  }

  const subtotal = cart.reduce((sum, item) => sum + ((item.precioOferta || item.precio) * item.cantidad), 0)
  const descuentoMonto = subtotal * descuento
  const envio = envioGratis ? 0 : 5000
  const total = subtotal - descuentoMonto + envio

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }

  if (pedidoCompletado) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFFFFF 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: '500px', padding: '40px' }}>
          <div style={{ width: '120px', height: '120px', background: 'linear-gradient(135deg, #4CAF50, #45A049)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px', boxShadow: '0 20px 40px rgba(76,175,80,0.3)' }}>
            <span style={{ fontSize: '64px' }}>✓</span>
          </div>
          <h2 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '16px' }}>¡Pedido realizado con éxito! 🎉</h2>
          <p style={{ fontSize: '16px', color: '#666666', marginBottom: '32px' }}>Hemos enviado la confirmación a tu correo electrónico.<br />Puedes hacer seguimiento de tu pedido en "Mis Pedidos".</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/cliente/mis-pedidos')} style={{ background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', border: 'none', padding: '14px 32px', borderRadius: '50px', cursor: 'pointer', fontWeight: '600' }}>Ver mis pedidos →</button>
            <button onClick={() => navigate('/cliente/tienda')} style={{ background: 'transparent', border: '2px solid #E0E0E0', padding: '14px 32px', borderRadius: '50px', cursor: 'pointer', fontWeight: '500' }}>Seguir comprando</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', position: 'relative', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFFFFF 100%)' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(circle at 20% 50%, rgba(236,91,19,0.03) 0%, transparent 50%)', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 5, maxWidth: '1200px', margin: '0 auto', padding: '32px 40px' }}>
        <button onClick={() => navigate('/cliente/tienda')} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)', border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer', marginBottom: '24px', padding: '10px 20px', borderRadius: '30px' }}>
          <span>←</span> Volver a la tienda
        </button>

        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '800', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>Finalizar compra</h1>
          <p style={{ fontSize: '16px', color: '#666666' }}>Completa los siguientes pasos para realizar tu pedido</p>
        </div>

        {/* Barra de progreso - mantener igual */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '600px', margin: '0 auto', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '20px', left: '50px', right: '50px', height: '3px', background: 'rgba(236,91,19,0.2)', borderRadius: '3px', zIndex: 0 }}>
              <div style={{ width: `${((step - 1) / 2) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #EC5B13, #FF8A42)', borderRadius: '3px', transition: 'width 0.5s' }} />
            </div>
            {[
              { num: 1, label: 'Carrito', icon: '🛒', desc: 'Revisa tus productos' },
              { num: 2, label: 'Dirección', icon: '📍', desc: 'Dónde recibirlo' },
              { num: 3, label: 'Pago', icon: '💳', desc: 'Método de pago' }
            ].map((item) => (
              <div key={item.num} style={{ textAlign: 'center', flex: 1, position: 'relative', zIndex: 1 }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: step >= item.num ? 'linear-gradient(135deg, #EC5B13, #FF8A42)' : '#FFFFFF', border: step >= item.num ? 'none' : '2px solid rgba(236,91,19,0.3)', color: step >= item.num ? '#FFFFFF' : '#EC5B13', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', fontWeight: 'bold', fontSize: '22px', boxShadow: step >= item.num ? '0 8px 20px rgba(236,91,19,0.3)' : 'none' }}>
                  {step > item.num ? '✓' : item.icon}
                </div>
                <div style={{ fontSize: '14px', fontWeight: step >= item.num ? '700' : '500', color: step >= item.num ? '#EC5B13' : '#999999', marginTop: '12px' }}>{item.label}</div>
                <div style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
          {/* Formulario */}
          <div style={{ flex: 2, minWidth: '300px' }}>
            <div style={{ background: 'white', borderRadius: '32px', padding: '32px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}>
              <form onSubmit={handleSubmit}>
                {step === 1 && (
                  <div>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', color: '#333' }}>
                      <span style={{ fontSize: '28px' }}>🛒</span> Resumen del pedido
                    </h2>
                    {cart.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                        <span style={{ fontSize: '80px' }}>🛒</span>
                        <p style={{ fontSize: '18px', color: '#666666', marginTop: '24px' }}>Tu carrito está vacío</p>
                        <Link to="/cliente/tienda" style={{ display: 'inline-block', marginTop: '20px', color: '#EC5B13', textDecoration: 'none', fontWeight: '600' }}>Ir a la tienda →</Link>
                      </div>
                    ) : (
                      <div>
                        {cart.map((item, idx) => (
                          <div key={item.id} style={{ display: 'flex', gap: '20px', padding: '20px 0', borderBottom: '1px solid #F0F0F0' }}>
                            <img src={item.imagen} alt={item.nombre} style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '20px', backgroundColor: '#F9F9F9' }} />
                            <div style={{ flex: 1 }}>
                              <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '6px', color: '#333' }}>{item.nombre}</h3>
                              <p style={{ fontSize: '13px', color: '#666666', marginBottom: '8px' }}>{item.proveedor}</p>
                              <p style={{ fontSize: '18px', fontWeight: '700', color: '#EC5B13' }}>{formatCOP(item.precioOferta || item.precio)}</p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <button type="button" onClick={() => updateQuantity(item.id, item.cantidad - 1)} style={{ width: '36px', height: '36px', borderRadius: '12px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', fontSize: '20px' }}>-</button>
                              <span style={{ width: '36px', textAlign: 'center', fontWeight: '600', fontSize: '16px' }}>{item.cantidad}</span>
                              <button type="button" onClick={() => updateQuantity(item.id, item.cantidad + 1)} style={{ width: '36px', height: '36px', borderRadius: '12px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer', fontSize: '20px' }}>+</button>
                            </div>
                            <button type="button" onClick={() => removeItem(item.id)} style={{ background: 'none', border: 'none', color: '#F44336', cursor: 'pointer', fontSize: '24px', padding: '0 8px' }}>✕</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', color: '#333' }}>
                      <span style={{ fontSize: '28px' }}>📍</span> Dirección de envío
                    </h2>
                    <div style={{ marginBottom: '24px' }}>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Dirección *</label>
                      <input type="text" name="direccion" value={formData.direccion} onChange={handleInputChange} placeholder="Calle 123 #45-67" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} required />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Ciudad *</label>
                        <input type="text" name="ciudad" value={formData.ciudad} onChange={handleInputChange} placeholder="Bogotá" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} required />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Código postal</label>
                        <input type="text" name="codigoPostal" value={formData.codigoPostal} onChange={handleInputChange} placeholder="110111" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} />
                      </div>
                    </div>
                    <div style={{ marginBottom: '24px' }}>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Barrio</label>
                      <input type="text" name="barrio" value={formData.barrio} onChange={handleInputChange} placeholder="Chapinero" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} />
                    </div>
                    <div style={{ marginBottom: '24px' }}>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Instrucciones adicionales</label>
                      <textarea name="instrucciones" value={formData.instrucciones} onChange={handleInputChange} placeholder="Punto de referencia, código de acceso..." rows="3" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '14px', resize: 'vertical' }} />
                    </div>
                    <div style={{ marginBottom: '24px' }}>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Teléfono de contacto *</label>
                      <input type="tel" name="telefono" value={formData.telefono} onChange={handleInputChange} placeholder="3001234567" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} required />
                    </div>
                    <div style={{ padding: '20px', background: 'linear-gradient(135deg, #FFF5F0, #FFFFFF)', borderRadius: '20px', border: '1px solid rgba(236,91,19,0.1)' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={guardarDireccion} onChange={(e) => setGuardarDireccion(e.target.checked)} style={{ width: '20px', height: '20px', cursor: 'pointer' }} />
                        <span style={{ fontSize: '14px', color: '#333', fontWeight: '500' }}>📦 Guardar esta dirección para futuras compras</span>
                      </label>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', color: '#333' }}>
                      <span style={{ fontSize: '28px' }}>💳</span> Método de pago
                    </h2>
                    <div style={{ marginBottom: '32px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
                        {[
                          { id: 'tarjeta', icon: '💳', label: 'Tarjeta', desc: 'Crédito/Débito' },
                          { id: 'transferencia', icon: '🏦', label: 'Transferencia', desc: 'Bancaria' },
                          { id: 'contraentrega', icon: '💵', label: 'Contra entrega', desc: 'Pago al recibir' }
                        ].map(metodo => (
                          <div key={metodo.id} onClick={() => setFormData({ ...formData, metodoPago: metodo.id })} style={{ padding: '20px', background: formData.metodoPago === metodo.id ? 'linear-gradient(135deg, #FFF5F0, #FFFFFF)' : '#F9F9F9', border: formData.metodoPago === metodo.id ? '2px solid #EC5B13' : '1px solid #E0E0E0', borderRadius: '20px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.3s', transform: formData.metodoPago === metodo.id ? 'scale(1.02)' : 'scale(1)' }}>
                            <span style={{ fontSize: '40px', display: 'block', marginBottom: '12px' }}>{metodo.icon}</span>
                            <p style={{ fontSize: '16px', fontWeight: '700', color: '#333', marginBottom: '4px' }}>{metodo.label}</p>
                            <p style={{ fontSize: '12px', color: '#666' }}>{metodo.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {formData.metodoPago === 'tarjeta' && (
                      <div>
                        <div style={{ marginBottom: '20px' }}>
                          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Nombre en la tarjeta *</label>
                          <input type="text" name="nombreTarjeta" value={formData.nombreTarjeta} onChange={handleInputChange} placeholder="Como aparece en la tarjeta" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} required />
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                          <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Número de tarjeta *</label>
                          <input type="text" name="numeroTarjeta" value={formData.numeroTarjeta} onChange={handleInputChange} placeholder="1234 5678 9012 3456" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} required />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>Fecha expiración *</label>
                            <input type="text" name="fechaExpiracion" value={formData.fechaExpiracion} onChange={handleInputChange} placeholder="MM/AA" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} required />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>CVV *</label>
                            <input type="text" name="cvv" value={formData.cvv} onChange={handleInputChange} placeholder="123" style={{ width: '100%', padding: '14px', borderRadius: '16px', border: '2px solid #F0F0F0', fontSize: '16px' }} required />
                          </div>
                        </div>
                      </div>
                    )}

                    {formData.metodoPago === 'transferencia' && (
                      <div style={{ padding: '24px', background: 'linear-gradient(135deg, #FFF5F0, #FFFFFF)', borderRadius: '20px', border: '1px solid rgba(236,91,19,0.1)' }}>
                        <p style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: '#333' }}>🏦 Datos para transferencia:</p>
                        <div style={{ fontSize: '14px', color: '#666', lineHeight: '2' }}>
                          <p><strong>Banco:</strong> DogCare Bank</p>
                          <p><strong>Cuenta Corriente:</strong> 123-456789-01</p>
                          <p><strong>Titular:</strong> DogCare S.A.S.</p>
                          <p><strong>Referencia:</strong> Tu número de pedido</p>
                        </div>
                        <div style={{ marginTop: '16px', padding: '12px', background: '#FEF3E8', borderRadius: '12px' }}>
                          <p style={{ fontSize: '13px', color: '#EC5B13' }}>⚠️ Una vez realices la transferencia, adjunta el comprobante en "Mis Pedidos"</p>
                        </div>
                      </div>
                    )}

                    {formData.metodoPago === 'contraentrega' && (
                      <div style={{ padding: '24px', background: 'linear-gradient(135deg, #FFF5F0, #FFFFFF)', borderRadius: '20px', border: '1px solid rgba(236,91,19,0.1)' }}>
                        <p style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', color: '#333' }}>💵 Pago contra entrega</p>
                        <p style={{ fontSize: '14px', color: '#666', marginBottom: '12px' }}>Pagarás en efectivo al recibir tu pedido.</p>
                        <div style={{ padding: '12px', background: '#FEF3E8', borderRadius: '12px' }}>
                          <p style={{ fontSize: '13px', color: '#EC5B13' }}>📌 Recuerda tener el monto exacto. No aceptamos cheques.</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px' }}>
                  {step > 1 && (
                    <button type="button" onClick={() => setStep(step - 1)} style={{ padding: '14px 32px', borderRadius: '50px', border: '2px solid #E0E0E0', backgroundColor: 'transparent', color: '#666666', cursor: 'pointer', fontWeight: '600', fontSize: '15px' }}>← Atrás</button>
                  )}
                  <button type="submit" disabled={loading} style={{ padding: '14px 40px', borderRadius: '50px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: '#FFFFFF', cursor: loading ? 'not-allowed' : 'pointer', marginLeft: step === 1 ? 'auto' : 0, fontWeight: '700', fontSize: '16px', boxShadow: '0 8px 20px rgba(236,91,19,0.3)', opacity: loading ? 0.7 : 1 }}>
                    {loading ? 'Procesando...' : (step < 3 ? 'Continuar →' : '✅ Realizar pedido')}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Resumen lateral - mantener igual */}
          <div style={{ flex: 1, minWidth: '300px' }}>
            <div style={{ background: 'white', borderRadius: '32px', padding: '28px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', position: 'sticky', top: '100px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', color: '#333' }}>
                <span>🛒</span> Resumen del pedido
              </h3>

              <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <input type="text" placeholder="🎟️ Código de cupón" value={cuponCode} onChange={(e) => setCuponCode(e.target.value)} style={{ flex: 1, padding: '12px 16px', borderRadius: '50px', border: '2px solid #F0F0F0', fontSize: '14px' }} />
                  <button onClick={aplicarCupon} style={{ padding: '12px 24px', borderRadius: '50px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Aplicar</button>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '15px', color: '#666' }}>
                  <span>Subtotal ({cart.reduce((sum, i) => sum + i.cantidad, 0)} productos)</span>
                  <span style={{ fontWeight: '600', color: '#333' }}>{formatCOP(subtotal)}</span>
                </div>
                {descuento > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '15px', color: '#4CAF50' }}>
                    <span>🎉 Descuento ({descuento * 100}%)</span>
                    <span style={{ fontWeight: '600' }}>-{formatCOP(descuentoMonto)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '15px', color: '#666' }}>
                  <span>🚚 Envío</span>
                  <span style={{ fontWeight: '600', color: envioGratis ? '#4CAF50' : '#333' }}>{envioGratis ? 'GRATIS' : formatCOP(envio)}</span>
                </div>
              </div>

              <div style={{ borderTop: '2px solid #F0F0F0', margin: '16px 0', paddingTop: '20px', background: 'linear-gradient(135deg, #FFF5F0, #FFFFFF)', margin: '-16px -28px 0 -28px', padding: '20px 28px', borderRadius: '0 0 32px 32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '18px', fontWeight: '700', color: '#333' }}>Total</span>
                  <span style={{ fontSize: '28px', fontWeight: '800', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{formatCOP(total)}</span>
                </div>
                <p style={{ fontSize: '12px', color: '#999', marginTop: '8px', textAlign: 'center' }}>IVA incluido</p>
              </div>

              <div style={{ marginTop: '24px', textAlign: 'center' }}>
                <p style={{ fontSize: '12px', color: '#999', marginBottom: '12px' }}>Aceptamos</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', fontSize: '28px' }}>
                  <span>💳</span><span>🏦</span><span>💵</span>
                </div>
                <p style={{ fontSize: '11px', color: '#999', marginTop: '12px' }}>Pagos 100% seguros</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Botón de ayuda flotante - mantener igual */}
      <button onClick={() => setShowHelpPanel(!showHelpPanel)} style={{ position: 'fixed', bottom: '30px', right: '30px', width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', border: 'none', cursor: 'pointer', boxShadow: '0 8px 20px rgba(236,91,19,0.4)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: '28px' }}>❓</span>
      </button>

      {showHelpPanel && (
        <>
          <div onClick={() => setShowHelpPanel(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 200 }} />
          <div style={{ position: 'fixed', right: showHelpPanel ? '0' : '-400px', top: 0, width: '380px', height: '100vh', background: 'white', boxShadow: '-8px 0 32px rgba(0,0,0,0.1)', zIndex: 201, transition: 'right 0.3s', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '24px', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><h3 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '4px' }}>❓ ¿Necesitas ayuda?</h3><p style={{ fontSize: '13px', opacity: 0.9 }}>Respondemos tus dudas</p></div>
                <button onClick={() => setShowHelpPanel(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', color: 'white' }}>✕</button>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#333', marginBottom: '12px' }}>📌 Preguntas frecuentes</h4>
                {[
                  { q: '¿Cómo aplico un cupón?', a: 'Ingresa el código en el campo "Código de cupón" y haz clic en "Aplicar"' },
                  { q: '¿Cuánto tarda el envío?', a: 'El tiempo de entrega es de 3-5 días hábiles' },
                  { q: '¿Puedo cambiar mi dirección?', a: 'Sí, puedes modificar la dirección en el paso 2' },
                  { q: '¿Qué métodos de pago aceptan?', a: 'Tarjeta, transferencia y contra entrega' }
                ].map((faq, idx) => (
                  <div key={idx} style={{ marginBottom: '16px', padding: '12px', background: '#F9F9F9', borderRadius: '12px' }}>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#EC5B13', marginBottom: '6px' }}>{faq.q}</p>
                    <p style={{ fontSize: '13px', color: '#666' }}>{faq.a}</p>
                  </div>
                ))}
              </div>
              <div style={{ padding: '16px', background: 'linear-gradient(135deg, #FFF5F0, #FFFFFF)', borderRadius: '16px', textAlign: 'center' }}>
                <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>💬</span>
                <p style={{ fontSize: '14px', fontWeight: '600', color: '#333', marginBottom: '4px' }}>¿No encuentras lo que buscas?</p>
                <p style={{ fontSize: '12px', color: '#666', marginBottom: '12px' }}>Contáctanos directamente</p>
                <button style={{ background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '30px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', width: '100%' }}>Chat con soporte →</button>
              </div>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid #F0F0F0', background: '#FAFAFA' }}>
              <p style={{ fontSize: '11px', color: '#999', textAlign: 'center' }}>Horario de atención: Lun-Vie 9am-6pm</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Checkout