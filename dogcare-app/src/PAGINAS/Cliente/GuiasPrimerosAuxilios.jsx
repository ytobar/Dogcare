import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const GuiasPrimerosAuxilios = () => {
  const navigate = useNavigate()
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas')
  const [busqueda, setBusqueda] = useState('')
  const [guiaSeleccionada, setGuiaSeleccionada] = useState(null)
  const [showVetModal, setShowVetModal] = useState(false)
  const [ubicacion, setUbicacion] = useState(null)
  const [cargandoUbicacion, setCargandoUbicacion] = useState(false)
  const [veterinariosCercanos, setVeterinariosCercanos] = useState([])
  const [clinicasCercanas, setClinicasCercanas] = useState([])

  // Veterinarios y clínicas de ejemplo (en producción se obtendrían de una API)
  const veterinariosSimulados = [
    { id: 1, nombre: 'Dr. Carlos Martínez', direccion: 'Calle 123 #45-67, Bogotá', telefono: '3001234567', distancia: '450m', rating: 4.9, disponible: true },
    { id: 2, nombre: 'Dra. Laura Gómez', direccion: 'Carrera 8 #12-34, Bogotá', telefono: '3007654321', distancia: '1.2km', rating: 4.8, disponible: true },
    { id: 3, nombre: 'Dr. Roberto Méndez', direccion: 'Avenida Chile #45-12, Bogotá', telefono: '3012345678', distancia: '2.5km', rating: 4.7, disponible: false }
  ]

  const clinicasSimuladas = [
    { id: 1, nombre: 'Clínica Veterinaria Central', direccion: 'Calle 123 #45-67, Bogotá', telefono: '6011234567', distancia: '450m', rating: 4.9, urgencias: true },
    { id: 2, nombre: 'Veterinaria 24/7', direccion: 'Carrera 15 #88-20, Bogotá', telefono: '6017654321', distancia: '1.5km', rating: 4.8, urgencias: true },
    { id: 3, nombre: 'Centro Veterinario Patitas', direccion: 'Avenida Suba #123-45, Bogotá', telefono: '6019876543', distancia: '3km', rating: 4.6, urgencias: false }
  ]

  // Obtener ubicación del usuario
  const obtenerUbicacion = () => {
    setCargandoUbicacion(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUbicacion({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          })
          setCargandoUbicacion(false)
          // En producción, aquí se llamaría a una API de Google Maps para buscar veterinarios cercanos
          setVeterinariosCercanos(veterinariosSimulados)
          setClinicasCercanas(clinicasSimuladas)
        },
        (error) => {
          console.error('Error obteniendo ubicación:', error)
          setCargandoUbicacion(false)
          alert('No se pudo obtener tu ubicación. Por favor, activa el GPS y recarga la página.')
          // Mostrar datos de ejemplo sin GPS
          setVeterinariosCercanos(veterinariosSimulados)
          setClinicasCercanas(clinicasSimuladas)
        }
      )
    } else {
      alert('Tu navegador no soporta geolocalización')
      setCargandoUbicacion(false)
      setVeterinariosCercanos(veterinariosSimulados)
      setClinicasCercanas(clinicasSimuladas)
    }
  }

  // Abrir mapa con Google Maps
  const abrirMapa = (direccion) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`
    window.open(url, '_blank')
  }

  // Llamar por teléfono
  const llamarTelefono = (telefono) => {
    window.location.href = `tel:${telefono}`
  }

  // Abrir WhatsApp
  const abrirWhatsApp = (telefono) => {
    window.open(`https://wa.me/${telefono}`, '_blank')
  }

  const categorias = [
    { id: 'todas', nombre: 'Todas', icono: '📚', color: '#EC5B13' },
    { id: 'heridas', nombre: 'Heridas', icono: '🩹', color: '#F44336' },
    { id: 'intoxicacion', nombre: 'Intoxicación', icono: '⚠️', color: '#FF9800' },
    { id: 'rcp', nombre: 'RCP', icono: '❤️', color: '#E91E63' },
    { id: 'golpe-calor', nombre: 'Golpe de calor', icono: '🌡️', color: '#2196F3' },
    { id: 'convulsiones', nombre: 'Convulsiones', icono: '⚡', color: '#9C27B0' }
  ]

  const guias = [
    {
      id: 1,
      titulo: 'Cómo actuar ante una herida',
      categoria: 'heridas',
      descripcion: 'Aprende a limpiar y vendar heridas en perros',
      imagen: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=250&fit=crop',
      pasos: [
        'Lávate bien las manos antes de tocar la herida',
        'Usa guantes si es posible para evitar infecciones',
        'Limpia la herida con suero fisiológico o agua tibia',
        'Aplica un antiséptico suave como clorhexidina',
        'Cubre la herida con una gasa estéril',
        'Si sangra mucho, aplica presión con una gasa limpia',
        'Acude al veterinario si la herida es profunda'
      ],
      consejos: 'No uses alcohol ni agua oxigenada, pueden dañar el tejido',
      cuandoIrAlVet: 'Herida profunda, sangrado excesivo, signos de infección'
    },
    {
      id: 2,
      titulo: 'Qué hacer en caso de intoxicación',
      categoria: 'intoxicacion',
      descripcion: 'Identifica síntomas y actúa rápido',
      imagen: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=250&fit=crop',
      pasos: [
        'Identifica la sustancia tóxica (chocolate, plantas, medicamentos)',
        'No induzcas el vómito sin consultar al veterinario',
        'Llama inmediatamente al veterinario',
        'Lleva una muestra de la sustancia si es posible',
        'Mantén al perro tranquilo y en un lugar fresco'
      ],
      consejos: 'Chocolate, uvas, cebolla y xylitol son muy tóxicos para perros',
      cuandoIrAlVet: 'Siempre que sospeches intoxicación, acude de inmediato'
    },
    {
      id: 3,
      titulo: 'RCP para perros',
      categoria: 'rcp',
      descripcion: 'Aprende a reanimar a tu mascota en caso de emergencia',
      imagen: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=250&fit=crop',
      pasos: [
        'Verifica si está consciente y respira',
        'Coloca al perro sobre su lado derecho',
        'Localiza el corazón (detrás del codo)',
        'Realiza 30 compresiones a ritmo de 100-120 por minuto',
        'Da 2 respiraciones boca a nariz',
        'Repite el ciclo hasta que respire o llegue ayuda'
      ],
      consejos: 'Para perros pequeños, usa solo dos dedos para las compresiones',
      cuandoIrAlVet: 'Inmediatamente después de la reanimación'
    },
    {
      id: 4,
      titulo: 'Golpe de calor en perros',
      categoria: 'golpe-calor',
      descripcion: 'Reconoce y trata la hipertermia canina',
      imagen: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=250&fit=crop',
      pasos: [
        'Lleva al perro a un lugar fresco y sombreado',
        'Ofrece agua fresca, no helada',
        'Moja sus patas, vientre y cabeza con agua tibia',
        'Usa un ventilador si está disponible',
        'No uses agua helada ni hielo directamente'
      ],
      consejos: 'Nunca dejes a tu perro dentro del coche en días calurosos',
      cuandoIrAlVet: 'Si no mejora en 10-15 minutos o tiene convulsiones'
    },
    {
      id: 5,
      titulo: 'Convulsiones en perros',
      categoria: 'convulsiones',
      descripcion: 'Qué hacer durante una crisis epiléptica',
      imagen: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=250&fit=crop',
      pasos: [
        'Aleja objetos con los que pueda golpearse',
        'No metas las manos en su boca',
        'Apaga luces y sonidos fuertes',
        'Cronometra la duración de la convulsión',
        'Mantén la calma y espera a que termine'
      ],
      consejos: 'Las convulsiones suelen durar 1-2 minutos',
      cuandoIrAlVet: 'Si dura más de 5 minutos o son repetidas'
    }
  ]

  const guiasFiltradas = guias.filter(g => {
    const matchCategoria = categoriaSeleccionada === 'todas' || g.categoria === categoriaSeleccionada
    const matchBusqueda = g.titulo.toLowerCase().includes(busqueda.toLowerCase()) || g.descripcion.toLowerCase().includes(busqueda.toLowerCase())
    return matchCategoria && matchBusqueda
  })

  const getCategoriaInfo = (catId) => {
    return categorias.find(c => c.id === catId) || categorias[0]
  }

  return (
    <>
      <button onClick={() => navigate('/cliente/dashboard')} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(236,91,19,0.1)', border: 'none', color: '#EC5B13', fontSize: '14px', fontWeight: '500', cursor: 'pointer', marginBottom: '20px', padding: '10px 20px', borderRadius: '30px' }}>
        <span>←</span> Volver al Dashboard
      </button>

      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#333333', marginBottom: '8px' }}>Guías de Primeros Auxilios</h1>
        <p style={{ fontSize: '14px', color: '#666666' }}>Aprende a actuar en emergencias con tu mascota</p>
      </div>

      {/* Botón de contacto veterinario */}
      <div style={{ 
        background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', 
        borderRadius: '20px', 
        padding: '20px', 
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h3 style={{ color: 'white', margin: 0, fontSize: '16px', fontWeight: '600' }}>🏥 ¿Necesitas atención veterinaria urgente?</h3>
          <p style={{ color: 'rgba(255,255,255,0.9)', margin: '4px 0 0 0', fontSize: '13px' }}>Encuentra clínicas y veterinarios cerca de ti</p>
        </div>
        <button 
          onClick={() => { obtenerUbicacion(); setShowVetModal(true); }}
          style={{
            background: 'white',
            border: 'none',
            padding: '12px 28px',
            borderRadius: '40px',
            color: '#EC5B13',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '14px'
          }}
        >
          <span>📍</span> Buscar veterinarios cercanos
        </button>
      </div>

      {/* Buscador */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px' }}>🔍</span>
          <input 
            type="text" 
            placeholder="Buscar guías..." 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ width: '100%', padding: '14px 16px 14px 48px', borderRadius: '40px', border: '1px solid #E0E0E0', fontSize: '14px' }}
          />
        </div>
      </div>

      {/* Categorías */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' }}>
        {categorias.map(cat => (
          <button
            key={cat.id}
            onClick={() => setCategoriaSeleccionada(cat.id)}
            style={{
              padding: '10px 20px',
              borderRadius: '40px',
              background: categoriaSeleccionada === cat.id ? `linear-gradient(135deg, ${cat.color}, ${cat.color}dd)` : '#F5F5F5',
              border: 'none',
              color: categoriaSeleccionada === cat.id ? 'white' : '#666',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: categoriaSeleccionada === cat.id ? '600' : '400',
              transition: 'all 0.2s'
            }}
          >
            <span>{cat.icono}</span> {cat.nombre}
          </button>
        ))}
      </div>

      {/* Lista de guías */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
        {guiasFiltradas.map(guia => {
          const catInfo = getCategoriaInfo(guia.categoria)
          return (
            <div key={guia.id} style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', cursor: 'pointer' }} onClick={() => setGuiaSeleccionada(guia)}>
              <div style={{ height: '160px', background: `linear-gradient(135deg, ${catInfo.color}20, ${catInfo.color}10)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '64px' }}>{catInfo.icono}</span>
              </div>
              <div style={{ padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', background: `${catInfo.color}20`, color: catInfo.color, padding: '4px 12px', borderRadius: '20px' }}>{catInfo.nombre}</span>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px', color: '#333' }}>{guia.titulo}</h3>
                <p style={{ fontSize: '13px', color: '#666', lineHeight: '1.5' }}>{guia.descripcion}</p>
                <button style={{ marginTop: '16px', background: 'none', border: 'none', color: '#EC5B13', fontSize: '13px', fontWeight: '500', cursor: 'pointer' }}>
                  Leer guía completa →
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal de guía completa */}
      {guiaSeleccionada && (
        <>
          <div onClick={() => setGuiaSeleccionada(null)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)', zIndex: 999 }} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '550px', maxHeight: '80vh', background: 'white', borderRadius: '24px', zIndex: 1000, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 24px', background: `linear-gradient(135deg, ${getCategoriaInfo(guiaSeleccionada.categoria).color}, ${getCategoriaInfo(guiaSeleccionada.categoria).color}dd)`, color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '12px', opacity: 0.9 }}>{getCategoriaInfo(guiaSeleccionada.categoria).nombre}</span>
                <h3 style={{ fontSize: '20px', fontWeight: '700', margin: '4px 0 0 0' }}>{guiaSeleccionada.titulo}</h3>
              </div>
              <button onClick={() => setGuiaSeleccionada(null)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', color: 'white', fontSize: '18px' }}>✕</button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>📝 Pasos a seguir</h4>
                <ol style={{ margin: 0, paddingLeft: '20px' }}>
                  {guiaSeleccionada.pasos.map((paso, idx) => (
                    <li key={idx} style={{ marginBottom: '8px', fontSize: '14px', color: '#333' }}>{paso}</li>
                  ))}
                </ol>
              </div>
              <div style={{ marginBottom: '24px', padding: '16px', background: '#FFF3E0', borderRadius: '16px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>💡 Consejo importante</h4>
                <p style={{ fontSize: '13px', color: '#E65100', margin: 0 }}>{guiaSeleccionada.consejos}</p>
              </div>
              <div style={{ padding: '16px', background: '#FFEBEE', borderRadius: '16px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>🏥 Cuándo acudir al veterinario</h4>
                <p style={{ fontSize: '13px', color: '#C62828', margin: 0 }}>{guiaSeleccionada.cuandoIrAlVet}</p>
              </div>
            </div>
            <div style={{ padding: '16px 20px', borderTop: '1px solid #F0F0F0', display: 'flex', gap: '12px' }}>
              <button onClick={() => setGuiaSeleccionada(null)} style={{ flex: 1, padding: '12px', borderRadius: '40px', border: '1px solid #E0E0E0', background: 'transparent', cursor: 'pointer' }}>Cerrar</button>
              <button onClick={() => alert('📄 Descargando guía PDF...')} style={{ flex: 1, padding: '12px', borderRadius: '40px', border: 'none', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', cursor: 'pointer', fontWeight: '500' }}>📥 Descargar PDF</button>
            </div>
          </div>
        </>
      )}

      {/* Modal de veterinarios cercanos */}
      {showVetModal && (
        <>
          <div onClick={() => setShowVetModal(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)', zIndex: 999 }} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '500px', maxHeight: '80vh', background: 'white', borderRadius: '24px', zIndex: 1000, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 24px', background: 'linear-gradient(135deg, #EC5B13, #FF8A42)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>🏥 Veterinarios cercanos</h3>
                <p style={{ fontSize: '12px', opacity: 0.9, margin: '4px 0 0 0' }}>
                  {ubicacion ? '📍 Usando tu ubicación actual' : '📱 Activa el GPS para ver resultados precisos'}
                </p>
              </div>
              <button onClick={() => setShowVetModal(false)} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', color: 'white', fontSize: '18px' }}>✕</button>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
              {cargandoUbicacion ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <div style={{ width: '40px', height: '40px', border: '3px solid #EC5B13', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 16px auto', animation: 'spin 1s linear infinite' }} />
                  <p>Obteniendo tu ubicación...</p>
                </div>
              ) : (
                <>
                  {/* Clínicas de urgencia */}
                  <div style={{ marginBottom: '24px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>🚨</span> Clínicas de urgencia 24/7
                    </h4>
                    {clinicasCercanas.filter(c => c.urgencias).map(clinica => (
                      <div key={clinica.id} style={{ marginBottom: '12px', padding: '16px', background: '#FFF3E0', borderRadius: '16px', border: '1px solid #FFE0B2' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                          <div>
                            <p style={{ fontWeight: '700', margin: 0 }}>{clinica.nombre}</p>
                            <p style={{ fontSize: '12px', color: '#666', margin: '4px 0' }}>📍 {clinica.direccion}</p>
                            <p style={{ fontSize: '12px', color: '#666' }}>📞 {clinica.telefono}</p>
                          </div>
                          <span style={{ fontSize: '12px', background: '#F44336', color: 'white', padding: '4px 8px', borderRadius: '20px' }}>{clinica.distancia}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                          <button onClick={() => abrirMapa(clinica.direccion)} style={{ flex: 1, padding: '8px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '12px' }}>🗺️ Cómo llegar</button>
                          <button onClick={() => llamarTelefono(clinica.telefono)} style={{ flex: 1, padding: '8px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer', fontSize: '12px' }}>📞 Llamar</button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Veterinarios particulares */}
                  <div>
                    <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>👨‍⚕️</span> Veterinarios disponibles
                    </h4>
                    {veterinariosCercanos.map(vet => (
                      <div key={vet.id} style={{ marginBottom: '12px', padding: '16px', background: '#F9F9F9', borderRadius: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                          <div>
                            <p style={{ fontWeight: '700', margin: 0 }}>{vet.nombre}</p>
                            <p style={{ fontSize: '12px', color: '#666', margin: '4px 0' }}>📍 {vet.direccion}</p>
                            <p style={{ fontSize: '12px', color: '#666' }}>📞 {vet.telefono}</p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                              <span style={{ fontSize: '11px', color: '#FFB800' }}>⭐ {vet.rating}</span>
                              {vet.disponible ? (
                                <span style={{ fontSize: '10px', color: '#4CAF50' }}>✓ Disponible ahora</span>
                              ) : (
                                <span style={{ fontSize: '10px', color: '#F44336' }}>⏰ Ocupado</span>
                              )}
                            </div>
                          </div>
                          <span style={{ fontSize: '12px', background: '#E0E0E0', padding: '4px 8px', borderRadius: '20px' }}>{vet.distancia}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                          <button onClick={() => abrirMapa(vet.direccion)} style={{ flex: 1, padding: '8px', borderRadius: '30px', border: '1px solid #EC5B13', background: 'transparent', color: '#EC5B13', cursor: 'pointer', fontSize: '12px' }}>🗺️ Cómo llegar</button>
                          <button onClick={() => llamarTelefono(vet.telefono)} style={{ flex: 1, padding: '8px', borderRadius: '30px', border: 'none', background: '#EC5B13', color: 'white', cursor: 'pointer', fontSize: '12px' }}>📞 Llamar</button>
                          <button onClick={() => abrirWhatsApp(vet.telefono)} style={{ padding: '8px', borderRadius: '30px', border: '1px solid #25D366', background: 'transparent', color: '#25D366', cursor: 'pointer', fontSize: '12px' }}>💬 WhatsApp</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div style={{ padding: '16px 20px', borderTop: '1px solid #F0F0F0', textAlign: 'center', background: '#fafafa' }}>
              <p style={{ fontSize: '11px', color: '#999', margin: 0 }}>⚠️ En caso de emergencia grave, acude inmediatamente a la clínica más cercana</p>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}

export default GuiasPrimerosAuxilios