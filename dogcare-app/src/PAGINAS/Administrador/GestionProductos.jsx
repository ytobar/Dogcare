// src/PAGINAS/Administrador/GestionProductos.jsx
import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../utils/api'

const GestionProductos = () => {
    const navigate = useNavigate()
    const [productos, setProductos] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [mostrarModal, setMostrarModal] = useState(false)
    const [productoSeleccionado, setProductoSeleccionado] = useState(null)
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: 'alimentos',
        image_url: '',
        featured: false
    })

    useEffect(() => {
        const loadProductos = async () => {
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

            await cargarProductos()
        }

        loadProductos()
    }, [])

    const cargarProductos = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await api.get('/products')

            if (response.success && response.products) {
                setProductos(response.products)
            } else {
                setProductos([])
            }
        } catch (error) {
            console.error('Error cargando productos:', error)
            setError('No se pudieron cargar los productos')
            setProductos([])
        } finally {
            setLoading(false)
        }
    }

    const abrirModalAgregar = () => {
        setProductoSeleccionado(null)
        setFormData({
            name: '',
            description: '',
            price: '',
            stock: '',
            category: 'alimentos',
            image_url: '',
            featured: false
        })
        setMostrarModal(true)
    }

    const abrirModalEditar = (producto) => {
        setProductoSeleccionado(producto)
        setFormData({
            name: producto.name,
            description: producto.description || '',
            price: producto.price ? formatearPrecioInput(producto.price) : '',
            stock: producto.stock,
            category: producto.category,
            image_url: producto.image_url || '',
            featured: producto.featured || false
        })
        setMostrarModal(true)
    }

    // Función para formatear precio a string con puntos
    const formatearPrecioInput = (precio) => {
        if (!precio) return ''
        return precio.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    }

    // Función para limpiar puntos y convertir a número
    const limpiarPrecio = (precioStr) => {
        if (!precioStr) return 0
        // Eliminar todos los puntos y convertir a número
        const precioLimpio = precioStr.toString().replace(/\./g, '')
        return parseFloat(precioLimpio) || 0
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target

        if (name === 'price') {
            // Permitir solo números y puntos
            const precioFormateado = value
                .replace(/[^0-9]/g, '') // Eliminar todo excepto números
                .replace(/\B(?=(\d{3})+(?!\d))/g, '.') // Agregar puntos cada 3 dígitos

            setFormData({
                ...formData,
                price: precioFormateado
            })
        } else {
            setFormData({
                ...formData,
                [name]: type === 'checkbox' ? checked : value
            })
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const precioNumerico = limpiarPrecio(formData.price)

            if (precioNumerico <= 0) {
                setError('El precio debe ser mayor a 0')
                setLoading(false)
                return
            }

            const productData = {
                ...formData,
                price: precioNumerico,
                stock: parseInt(formData.stock) || 0
            }

            let response
            if (productoSeleccionado) {
                response = await api.put(`/products/${productoSeleccionado.id}`, productData)
            } else {
                response = await api.post('/products', productData)
            }

            if (response.success) {
                await cargarProductos()
                setMostrarModal(false)
                alert(productoSeleccionado ? 'Producto actualizado' : 'Producto creado')
            } else {
                setError(response.error || 'Error al guardar el producto')
            }
        } catch (error) {
            console.error('Error guardando producto:', error)
            setError(error.message || 'Error al guardar el producto')
        } finally {
            setLoading(false)
        }
    }

    const eliminarProducto = async (id, nombre) => {
        if (window.confirm(`¿Eliminar "${nombre}"? Esta acción no se puede deshacer.`)) {
            try {
                const response = await api.delete(`/products/${id}`)

                if (response.success) {
                    await cargarProductos()
                    alert('Producto eliminado')
                } else {
                    alert(response.error || 'Error al eliminar')
                }
            } catch (error) {
                console.error('Error eliminando:', error)
                alert(error.message || 'Error al eliminar')
            }
        }
    }

    const formatCOP = (price) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(price || 0)
    }

    const categorias = [
        { id: 'alimentos', label: 'Alimentos', icon: '🍖' },
        { id: 'juguetes', label: 'Juguetes', icon: '🎾' },
        { id: 'accesorios', label: 'Accesorios', icon: '🦮' }
    ]

    if (loading && productos.length === 0) {
        return (
            <>
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>Gestión de Productos</h1>
                    <p style={{ fontSize: '16px', color: '#666666' }}>Administra el catálogo de productos de la tienda</p>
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
                        <p>Cargando productos...</p>
                        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                    </div>
                </div>
            </>
        )
    }

    return (
        <>
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '32px', fontWeight: '800', color: '#333333', marginBottom: '8px' }}>🛍️ Gestión de Productos</h1>
                <p style={{ fontSize: '16px', color: '#666666' }}>Administra el catálogo de productos de la tienda</p>
            </div>

            {error && (
                <div style={{
                    backgroundColor: '#FFEBEE',
                    color: '#C62828',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    marginBottom: '20px'
                }}>
                    ❌ {error}
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
                <button
                    onClick={abrirModalAgregar}
                    style={{
                        padding: '12px 24px',
                        borderRadius: '30px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                        color: 'white',
                        cursor: 'pointer',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <span>➕</span> Agregar Producto
                </button>
            </div>

            <div style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#FEF3E8', borderBottom: '2px solid #EC5B13' }}>
                                <th style={{ padding: '16px', textAlign: 'left' }}>Producto</th>
                                <th style={{ padding: '16px', textAlign: 'left' }}>Categoría</th>
                                <th style={{ padding: '16px', textAlign: 'left' }}>Precio</th>
                                <th style={{ padding: '16px', textAlign: 'left' }}>Stock</th>
                                <th style={{ padding: '16px', textAlign: 'left' }}>Destacado</th>
                                <th style={{ padding: '16px', textAlign: 'left' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productos.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ padding: '60px', textAlign: 'center', color: '#666' }}>
                                        <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>📦</span>
                                        No hay productos registrados
                                    </td>
                                </tr>
                            ) : (
                                productos.map(p => {
                                    const categoria = categorias.find(c => c.id === p.category) || { icon: '📦', label: p.category }
                                    return (
                                        <tr key={p.id} style={{ borderBottom: '1px solid #F0F0F0' }}>
                                            <td style={{ padding: '16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <img
                                                        src={p.image_url || 'https://images.unsplash.com/photo-1567375698348-ef5e6a32cd57?w=60&h=60&fit=crop'}
                                                        alt={p.name}
                                                        style={{ width: '50px', height: '50px', borderRadius: '12px', objectFit: 'cover' }}
                                                        onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1567375698348-ef5e6a32cd57?w=60&h=60&fit=crop'}
                                                    />
                                                    <div>
                                                        <p style={{ fontWeight: '600', margin: 0 }}>{p.name}</p>
                                                        <p style={{ fontSize: '12px', color: '#999', margin: '4px 0 0 0' }}>
                                                            {p.description?.substring(0, 50)}...
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <span style={{ fontSize: '20px' }}>{categoria.icon}</span> {categoria.label}
                                            </td>
                                            <td style={{ padding: '16px', fontWeight: '600', color: '#EC5B13' }}>
                                                {formatCOP(p.price)}
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <span style={{
                                                    background: p.stock > 10 ? '#E8F5E9' : p.stock > 0 ? '#FFF3E0' : '#FFEBEE',
                                                    color: p.stock > 10 ? '#4CAF50' : p.stock > 0 ? '#FF9800' : '#F44336',
                                                    padding: '4px 12px',
                                                    borderRadius: '20px',
                                                    fontSize: '12px'
                                                }}>
                                                    {p.stock > 0 ? `${p.stock} unidades` : 'Agotado'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                {p.featured ? (
                                                    <span style={{ color: '#FF9800', fontSize: '20px' }}>⭐</span>
                                                ) : (
                                                    <span style={{ color: '#CCC', fontSize: '20px' }}>☆</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button
                                                        onClick={() => abrirModalEditar(p)}
                                                        style={{
                                                            padding: '6px 16px',
                                                            borderRadius: '20px',
                                                            border: '1px solid #2196F3',
                                                            background: 'transparent',
                                                            color: '#2196F3',
                                                            cursor: 'pointer',
                                                            fontSize: '12px'
                                                        }}
                                                    >
                                                        ✏️ Editar
                                                    </button>
                                                    <button
                                                        onClick={() => eliminarProducto(p.id, p.name)}
                                                        style={{
                                                            padding: '6px 16px',
                                                            borderRadius: '20px',
                                                            border: '1px solid #F44336',
                                                            background: 'transparent',
                                                            color: '#F44336',
                                                            cursor: 'pointer',
                                                            fontSize: '12px'
                                                        }}
                                                    >
                                                        🗑️ Eliminar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de Producto */}
            {mostrarModal && (
                <>
                    <div
                        onClick={() => setMostrarModal(false)}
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
                        width: '90%',
                        maxWidth: '550px',
                        maxHeight: '85vh',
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
                            color: 'white'
                        }}>
                            <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>
                                {productoSeleccionado ? 'Editar Producto' : 'Nuevo Producto'}
                            </h3>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
                            <form onSubmit={handleSubmit}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Nombre del producto *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
                                    />
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Descripción</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows="3"
                                        style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0', resize: 'vertical' }}
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Precio *</label>
                                        <input
                                            type="text"
                                            name="price"
                                            value={formData.price}
                                            onChange={handleChange}
                                            required
                                            placeholder="Ejemplo: 25000 o 25.000"
                                            style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
                                        />
                                        <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                                            Puedes usar punto como separador de miles (ej: 25.000)
                                        </p>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Stock *</label>
                                        <input
                                            type="number"
                                            name="stock"
                                            value={formData.stock}
                                            onChange={handleChange}
                                            required
                                            min="0"
                                            style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
                                        />
                                    </div>
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>Categoría *</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                        style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
                                    >
                                        {categorias.map(c => (
                                            <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>URL de imagen</label>
                                    <input
                                        type="text"
                                        name="image_url"
                                        value={formData.image_url}
                                        onChange={handleChange}
                                        placeholder="https://..."
                                        style={{ width: '100%', padding: '10px', borderRadius: '12px', border: '1px solid #E0E0E0' }}
                                    />
                                    <p style={{ fontSize: '11px', color: '#999', marginTop: '4px' }}>
                                        Deja vacío para usar imagen por defecto (Unsplash)
                                    </p>
                                </div>

                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            name="featured"
                                            checked={formData.featured}
                                            onChange={handleChange}
                                            style={{ width: '18px', height: '18px' }}
                                        />
                                        <span style={{ fontSize: '13px' }}>⭐ Marcar como producto destacado</span>
                                    </label>
                                </div>

                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <button
                                        type="button"
                                        onClick={() => setMostrarModal(false)}
                                        style={{
                                            flex: 1,
                                            padding: '12px',
                                            borderRadius: '40px',
                                            border: '1px solid #E0E0E0',
                                            background: 'transparent',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        style={{
                                            flex: 1,
                                            padding: '12px',
                                            borderRadius: '40px',
                                            border: 'none',
                                            background: 'linear-gradient(135deg, #EC5B13, #FF8A42)',
                                            color: 'white',
                                            cursor: loading ? 'not-allowed' : 'pointer',
                                            fontWeight: '600',
                                            opacity: loading ? 0.7 : 1
                                        }}
                                    >
                                        {loading ? 'Guardando...' : (productoSeleccionado ? 'Actualizar' : 'Crear Producto')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </>
            )}
        </>
    )
}

export default GestionProductos