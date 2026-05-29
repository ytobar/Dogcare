// src/PAGINAS/Cliente/Tienda.jsx
import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const Tienda = () => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [activeCategory, setActiveCategory] = useState('todos')
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('popular')
  const [productos, setProductos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Imagen por defecto local (usando Unsplash como respaldo confiable)
  const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=300&h=300&fit=crop'
  const DEFAULT_IMAGE_SMALL = 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=50&h=50&fit=crop'

  const categorias = [
    { id: 'todos', nombre: 'Todos', icono: '📦' },
    { id: 'alimentos', nombre: 'Alimentos', icono: '🍖' },
    { id: 'juguetes', nombre: 'Juguetes', icono: '🎾' },
    { id: 'accesorios', nombre: 'Accesorios', icono: '🛍️' }
  ]

  useEffect(() => {
    const loadData = async () => {
      const userData = api.getCurrentUser()
      if (!userData) {
        navigate('/login')
        return
      }
      setUser(userData)

      // Cargar carrito desde localStorage
      const storedCart = localStorage.getItem('dogcare_cart')
      if (storedCart) setCart(JSON.parse(storedCart))

      // Cargar productos desde el backend
      await loadProducts()
    }

    loadData()
  }, [])

  const loadProducts = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/products', false)

      if (response.success && response.products) {
        const productsFormatted = response.products.map(product => ({
          id: product.id,
          nombre: product.name,
          proveedor: 'DogCare',
          categoria: product.category || 'accesorios',
          precio: product.price,
          precioOferta: product.discount_price || null,
          stock: product.stock,
          // ✅ Usar image_url o imagen por defecto
          imagen: product.image_url || DEFAULT_IMAGE,
          descripcion: product.description || 'Producto de alta calidad para tu mascota',
          detalles: [product.description || 'Producto DogCare'],
          peso: product.weight || 'N/A',
          rating: product.rating || 4.5,
          vendidos: product.sold_count || 0,
          garantia: '30 días'
        }))
        setProductos(productsFormatted)
      } else {
        setProductos(productosEjemplo)
      }
    } catch (error) {
      console.error('Error cargando productos:', error)
      setProductos(productosEjemplo)
      setError('Usando productos de demostración. Conecta con el administrador.')
    } finally {
      setLoading(false)
    }
  }

  // Productos de ejemplo con imágenes de Unsplash (confiables)
  const productosEjemplo = [
    {
      id: 1,
      nombre: "Alimento Premium para Perros",
      proveedor: "DogCare",
      categoria: "alimentos",
      precio: 45990,
      precioOferta: 42900,
      stock: 45,
      imagen: "https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=300&h=300&fit=crop",
      descripcion: "Alimento nutritivo para perros adultos. Con proteínas de alta calidad y vitaminas esenciales.",
      detalles: ["Alta proteína", "Sin colorantes", "Vitaminas A, C, E"],
      peso: "2kg",
      rating: 4.8,
      vendidos: 234,
      garantia: "6 meses"
    },
    {
      id: 2,
      nombre: "Juguete Kong Clásico",
      proveedor: "Kong",
      categoria: "juguetes",
      precio: 35900,
      precioOferta: 32900,
      stock: 78,
      imagen: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=300&h=300&fit=crop",
      descripcion: "Juguete resistente para perros activos. Ideal para mantenerlos entretenidos.",
      detalles: ["Caucho natural", "Llenable con premios", "Resistente a mordidas"],
      medidas: "Talla M",
      rating: 4.9,
      vendidos: 456,
      garantia: "3 meses"
    },
    {
      id: 3,
      nombre: "Comedero Portátil",
      proveedor: "Miniso",
      categoria: "accesorios",
      precio: 42900,
      precioOferta: 39900,
      stock: 56,
      imagen: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=300&h=300&fit=crop",
      descripcion: "Bowl con botella de agua. Perfecto para paseos y viajes.",
      detalles: ["Portátil", "500ml", "Material anti-derrame"],
      medidas: "15cm",
      rating: 4.8,
      vendidos: 345,
      garantia: "3 meses"
    },
    {
      id: 4,
      nombre: "Cama Ortopédica",
      proveedor: "DogCare",
      categoria: "accesorios",
      precio: 129900,
      precioOferta: 99900,
      stock: 23,
      imagen: "https://images.unsplash.com/photo-1541599467233-2b5c97f5fc1f?w=300&h=300&fit=crop",
      descripcion: "Cama ortopédica para perros de todas las edades. Alivia dolores articulares.",
      detalles: ["Espuma de memoria", "Funda lavable", "Anti-deslizante"],
      medidas: "70x50cm",
      rating: 4.9,
      vendidos: 89,
      garantia: "1 año"
    },
    {
      id: 5,
      nombre: "Snacks Naturales",
      proveedor: "DogCare",
      categoria: "alimentos",
      precio: 15900,
      precioOferta: null,
      stock: 120,
      imagen: "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=300&h=300&fit=crop",
      descripcion: "Snacks 100% naturales sin conservantes. Perfectos para entrenamiento.",
      detalles: ["Sin gluten", "Altos en proteína", "Hechos con pollo real"],
      peso: "200g",
      rating: 4.7,
      vendidos: 567,
      garantia: "30 días"
    },
    {
      id: 6,
      nombre: "Cepillo Deslanador",
      proveedor: "DogCare",
      categoria: "accesorios",
      precio: 28900,
      precioOferta: 24900,
      stock: 67,
      imagen: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=300&h=300&fit=crop",
      descripcion: "Cepillo profesional para eliminar pelo muerto y subpelo.",
      detalles: ["Cuchilla de acero", "Mango ergonómico", "Fácil limpieza"],
      peso: "150g",
      rating: 4.6,
      vendidos: 234,
      garantia: "3 meses"
    }
  ]

  const addToCart = (producto) => {
    const existingItem = cart.find(item => item.id === producto.id)
    let newCart
    if (existingItem) {
      newCart = cart.map(item =>
        item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
      )
    } else {
      newCart = [...cart, { ...producto, cantidad: 1 }]
    }
    setCart(newCart)
    localStorage.setItem('dogcare_cart', JSON.stringify(newCart))

    // Mostrar notificación temporal
    const notif = document.createElement('div')
    notif.textContent = `${producto.nombre} añadido al carrito`
    notif.style.cssText = `
      position: fixed; bottom: 20px; right: 20px; background: #4CAF50; 
      color: white; padding: 12px 24px; border-radius: 40px; 
      z-index: 1000; font-size: 14px; animation: fadeOut 2s ease forwards;
    `
    document.body.appendChild(notif)
    setTimeout(() => notif.remove(), 2000)
  }

  const updateQuantity = (id, newCantidad) => {
    if (newCantidad < 1) {
      const newCart = cart.filter(item => item.id !== id)
      setCart(newCart)
      localStorage.setItem('dogcare_cart', JSON.stringify(newCart))
      return
    }
    const newCart = cart.map(item =>
      item.id === id ? { ...item, cantidad: newCantidad } : item
    )
    setCart(newCart)
    localStorage.setItem('dogcare_cart', JSON.stringify(newCart))
  }

  const removeFromCart = (id) => {
    const newCart = cart.filter(item => item.id !== id)
    setCart(newCart)
    localStorage.setItem('dogcare_cart', JSON.stringify(newCart))
  }

  // Filtrar y ordenar productos
  let productosFiltrados = productos.filter(p => {
    const matchCategory = activeCategory === 'todos' || p.categoria === activeCategory
    const matchSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.proveedor.toLowerCase().includes(searchTerm.toLowerCase())
    return matchCategory && matchSearch
  })

  if (sortBy === 'popular') {
    productosFiltrados = [...productosFiltrados].sort((a, b) => b.vendidos - a.vendidos)
  } else if (sortBy === 'precio-asc') {
    productosFiltrados = [...productosFiltrados].sort((a, b) => (a.precioOferta || a.precio) - (b.precioOferta || b.precio))
  } else if (sortBy === 'precio-desc') {
    productosFiltrados = [...productosFiltrados].sort((a, b) => (b.precioOferta || b.precio) - (a.precioOferta || a.precio))
  } else if (sortBy === 'rating') {
    productosFiltrados = [...productosFiltrados].sort((a, b) => b.rating - a.rating)
  }

  const getProveedorColor = (proveedor) => {
    const colores = { 'DogCare': '#EC5B13', 'Kong': '#F44336', 'Miniso': '#00BCD4', 'Dog Chow': '#4CAF50' }
    return colores[proveedor] || '#666666'
  }

  const formatCOP = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }

  if (loading) {
    return (
      <>
        <button onClick={() => navigate('/cliente/dashboard')} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
          border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
          marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
        }}>
          <span>←</span> Volver al Dashboard
        </button>
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{
            width: '50px', height: '50px', margin: '0 auto 20px',
            border: '3px solid #F3F3F3', borderTop: '3px solid #EC5B13',
            borderRadius: '50%', animation: 'spin 1s linear infinite'
          }} />
          <p style={{ color: '#666' }}>Cargando productos...</p>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </>
    )
  }

  return (
    <>
      <button onClick={() => navigate('/cliente/dashboard')} style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)',
        border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer',
        marginBottom: '20px', padding: '10px 20px', borderRadius: '30px'
      }}>
        <span>←</span> Volver al Dashboard
      </button>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>DogCare Tienda</h1>
          <p style={{ fontSize: '14px', color: '#666666' }}>Todo para tu mascota</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>🔍</span>
            <input type="text" placeholder="Buscar productos..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: '250px', padding: '12px 16px 12px 48px', borderRadius: '40px', border: '2px solid #F0F0F0', fontSize: '14px' }} />
          </div>

          <button onClick={() => setShowCart(!showCart)} style={{ position: 'relative', backgroundColor: '#FEF3E8', border: 'none', borderRadius: '40px', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <span style={{ fontSize: '20px' }}>🛒</span>
            <span>Carrito</span>
            {cart.length > 0 && (
              <span style={{ backgroundColor: '#EC5B13', color: 'white', borderRadius: '50%', width: '20px', height: '20px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'absolute', top: '-5px', right: '-5px' }}>
                {cart.reduce((sum, item) => sum + item.cantidad, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#FFF3E0', color: '#E65100', padding: '12px 16px', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', textAlign: 'center' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Categorías y ordenamiento */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {categorias.map(cat => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)} style={{
              padding: '10px 24px', borderRadius: '40px', border: activeCategory === cat.id ? 'none' : '1px solid #E0E0E0',
              backgroundColor: activeCategory === cat.id ? '#EC5B13' : '#FFFFFF', color: activeCategory === cat.id ? '#FFFFFF' : '#666666',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500'
            }}>
              <span>{cat.icono}</span> {cat.nombre}
            </button>
          ))}
        </div>

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: '10px 20px', borderRadius: '40px', border: '1px solid #E0E0E0', backgroundColor: 'white', fontSize: '14px', cursor: 'pointer' }}>
          <option value="popular">🔥 Más populares</option>
          <option value="precio-asc">💰 Precio: Menor a Mayor</option>
          <option value="precio-desc">💰 Precio: Mayor a Menor</option>
          <option value="rating">⭐ Mejor calificados</option>
        </select>
      </div>

      {/* Grid de productos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        {productosFiltrados.map(producto => (
          <div key={producto.id} style={{ backgroundColor: '#FFFFFF', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', transition: 'transform 0.2s', cursor: 'pointer' }}>
            <div style={{ position: 'relative', height: '200px', backgroundColor: '#F9F9F9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
              {producto.precioOferta && (
                <span style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: '#F44336', color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', zIndex: 1 }}>
                  -{Math.round(((producto.precio - producto.precioOferta) / producto.precio) * 100)}%
                </span>
              )}
              <img
                src={producto.imagen}
                alt={producto.nombre}
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                onError={(e) => {
                  e.target.src = DEFAULT_IMAGE
                }}
              />
            </div>

            <div style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#333333', margin: 0 }}>{producto.nombre}</h3>
                <span style={{ fontSize: '13px', color: '#FFB800', fontWeight: '500' }}>⭐ {producto.rating}</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ backgroundColor: getProveedorColor(producto.proveedor), padding: '2px 10px', borderRadius: '12px', color: 'white', fontSize: '10px', fontWeight: '500' }}>{producto.proveedor}</span>
                <span style={{ fontSize: '11px', color: '#666666' }}>{producto.peso || ''}</span>
              </div>

              <p style={{ fontSize: '13px', color: '#666666', marginBottom: '12px', lineHeight: '1.4' }}>{producto.descripcion.length > 80 ? producto.descripcion.substring(0, 80) + '...' : producto.descripcion}</p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                <div>
                  {producto.precioOferta ? (
                    <>
                      <span style={{ fontSize: '13px', color: '#999', textDecoration: 'line-through' }}>{formatCOP(producto.precio)}</span>
                      <span style={{ fontSize: '20px', fontWeight: '700', color: '#EC5B13', marginLeft: '8px' }}>{formatCOP(producto.precioOferta)}</span>
                    </>
                  ) : (
                    <span style={{ fontSize: '20px', fontWeight: '700', color: '#EC5B13' }}>{formatCOP(producto.precio)}</span>
                  )}
                  <span style={{ fontSize: '11px', color: '#666666', marginLeft: '6px' }}>stock: {producto.stock}</span>
                </div>
                <button onClick={(e) => { e.stopPropagation(); addToCart(producto); }} style={{ backgroundColor: '#EC5B13', color: 'white', border: 'none', padding: '8px 18px', borderRadius: '30px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>+ Añadir</button>
              </div>

              <button onClick={() => setSelectedProduct(producto)} style={{ marginTop: '12px', width: '100%', backgroundColor: 'transparent', color: '#EC5B13', border: '1px solid #EC5B13', padding: '8px', borderRadius: '30px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>Ver detalles</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de detalles del producto */}
      {selectedProduct && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }} onClick={() => setSelectedProduct(null)}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '28px', maxWidth: '500px', width: '90%', maxHeight: '80vh', overflowY: 'auto', padding: '24px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#333333' }}>{selectedProduct.nombre}</h2>
              <button onClick={() => setSelectedProduct(null)} style={{ background: 'none', border: 'none', fontSize: '26px', cursor: 'pointer', color: '#666' }}>✕</button>
            </div>

            <img
              src={selectedProduct.imagen}
              alt={selectedProduct.nombre}
              style={{ width: '100%', maxHeight: '200px', objectFit: 'contain', marginBottom: '16px', backgroundColor: '#F9F9F9', borderRadius: '16px' }}
              onError={(e) => {
                e.target.src = DEFAULT_IMAGE
              }}
            />

            <p style={{ fontSize: '14px', color: '#666666', marginBottom: '16px', lineHeight: '1.5' }}>{selectedProduct.descripcion}</p>

            <div style={{ backgroundColor: '#F9F9F9', padding: '16px', borderRadius: '16px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '10px', color: '#333' }}>Características:</h3>
              <ul style={{ marginLeft: '20px', fontSize: '13px', color: '#666666', listStyle: 'disc' }}>
                {selectedProduct.detalles?.map((d, i) => <li key={i} style={{ marginBottom: '4px' }}>{d}</li>)}
              </ul>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }} style={{ flex: 1, backgroundColor: '#EC5B13', color: 'white', border: 'none', padding: '12px', borderRadius: '40px', cursor: 'pointer', fontWeight: '500' }}>Añadir al carrito</button>
              <button onClick={() => setSelectedProduct(null)} style={{ flex: 1, backgroundColor: 'transparent', border: '1px solid #E0E0E0', padding: '12px', borderRadius: '40px', cursor: 'pointer' }}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Carrito lateral */}
      {showCart && (
        <div style={{ position: 'fixed', right: '20px', top: '100px', width: '340px', backgroundColor: '#FFFFFF', borderRadius: '24px', boxShadow: '0 12px 32px rgba(0,0,0,0.2)', zIndex: 100, maxHeight: '500px', overflowY: 'auto' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #E0E0E0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#333' }}>Mi Carrito</h3>
            <button onClick={() => setShowCart(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#666' }}>✕</button>
          </div>

          {cart.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
              <span style={{ fontSize: '56px' }}>🛒</span>
              <p style={{ fontSize: '14px', color: '#666666', marginTop: '12px' }}>Tu carrito está vacío</p>
            </div>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.id} style={{ padding: '12px 16px', borderBottom: '1px solid #F0F0F0', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img
                    src={item.imagen}
                    alt={item.nombre}
                    style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }}
                    onError={(e) => {
                      e.target.src = DEFAULT_IMAGE_SMALL
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '14px', fontWeight: '500', color: '#333' }}>{item.nombre}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                      <button onClick={() => updateQuantity(item.id, item.cantidad - 1)} style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer' }}>-</button>
                      <span style={{ minWidth: '20px', textAlign: 'center' }}>{item.cantidad}</span>
                      <button onClick={() => updateQuantity(item.id, item.cantidad + 1)} style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid #E0E0E0', background: 'white', cursor: 'pointer' }}>+</button>
                    </div>
                    <p style={{ fontSize: '12px', color: '#EC5B13', marginTop: '4px' }}>{formatCOP((item.precioOferta || item.precio) * item.cantidad)}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', color: '#F44336', cursor: 'pointer', fontSize: '18px' }}>✕</button>
                </div>
              ))}

              <div style={{ padding: '16px 20px', borderTop: '1px solid #E0E0E0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <span style={{ fontSize: '16px', fontWeight: '500' }}>Total:</span>
                  <span style={{ fontSize: '20px', fontWeight: '700', color: '#EC5B13' }}>{formatCOP(cart.reduce((sum, item) => sum + ((item.precioOferta || item.precio) * item.cantidad), 0))}</span>
                </div>
                <Link to="/cliente/checkout" style={{ display: 'block', backgroundColor: '#EC5B13', color: 'white', textAlign: 'center', padding: '12px', borderRadius: '40px', textDecoration: 'none', fontWeight: '500' }}>Proceder al pago</Link>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}

export default Tienda