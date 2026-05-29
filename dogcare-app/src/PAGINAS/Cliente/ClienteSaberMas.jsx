import React from 'react'
import { Link } from 'react-router-dom'

const ClienteSaberMas = () => {
  const features = [
    {
      icon: "📋",
      title: "Registro de Mascotas",
      description: "Crea perfiles completos con foto, nombre, raza, edad, peso y alergias. Puedes registrar hasta 5 mascotas por cuenta.",
      image: "https://media.istockphoto.com/id/1372099513/es/foto/foto-de-un-apuesto-joven-sentado-con-su-border-collie-en-la-sala-de-estar-y-usando-su-tel%C3%A9fono.jpg?s=612x612&w=0&k=20&c=pboApC-6HIaVjNXZMDRpCfk8ZnHk3kndPIe1JtDJofc=",
      align: "left"
    },
    {
      icon: "📅",
      title: "Agenda de Citas",
      description: "Agenda, modifica o cancela citas con veterinarios y cuidadores. Recibe recordatorios automáticos.",
      image: "https://thumbs.dreamstime.com/b/tienda-online-de-mascotas-concepto-compras-para-perros-425601889.jpg",
      align: "right"
    },
    {
      icon: "🩺",
      title: "Historial Médico",
      description: "Consulta el historial completo de tu mascota: vacunas, diagnósticos, tratamientos y documentos adjuntos.",
      image: "https://www.canecorsobarcelona.com/wp-content/uploads/2023/03/primera-cita-veterinaria-en-perros.jpg",
      align: "left"
    },
    {
      icon: "📊",
      title: "Reportes Médicos",
      description: "Genera reportes médicos y financieros en formato PDF o Excel para llevar control de gastos y salud.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR76FXVvelWaQlpeJIMFhGsQjaNcOkol6Kh7A&s",
      align: "right"
    },
    {
      icon: "🛒",
      title: "Tienda Integrada",
      description: "Compra alimentos, juguetes y accesorios directamente desde la app. Seguimiento de pedidos incluido.",
      image: "https://thumbs.dreamstime.com/b/tienda-online-de-mascotas-concepto-compras-para-perros-425601889.jpg",
      align: "left"
    },
    {
      icon: "🔔",
      title: "Recordatorios Inteligentes",
      description: "Recibe alertas de vacunas, desparasitaciones, citas programadas y vencimiento de tratamientos.",
      image: "https://postgradoveterinaria.com/wp-content/uploads/primeros-auxilios-para-animales.jpg",
      align: "right"
    }
  ]

  return (
    <div style={{
      minHeight: '100vh',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath fill='%23EC5B13' fill-opacity='0.05' d='M50,30 L60,40 L50,50 L40,40 L50,30 Z M70,50 L80,60 L70,70 L60,60 L70,50 Z M30,50 L40,60 L30,70 L20,60 L30,50 Z M50,70 L60,80 L50,90 L40,80 L50,70 Z'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'repeat',
      backgroundSize: '40px'
    }}>
      {/* Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 60px',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid #E0E0E0',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              backgroundColor: '#EC5B13',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ fontSize: '24px' }}>🐾</span>
            </div>
            <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#EC5B13' }}>
              DogCare
            </span>
          </div>
        </Link>
        <Link to="/" style={{
          padding: '10px 24px',
          borderRadius: '40px',
          textDecoration: 'none',
          backgroundColor: '#EC5B13',
          color: '#FFFFFF',
          fontWeight: '500',
          transition: 'all 0.3s ease'
        }}>
          Volver al inicio
        </Link>
      </header>

      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #FEF3E8 0%, #FFFFFF 100%)',
        padding: '80px 40px',
        textAlign: 'center'
      }}>
        <div style={{
          width: '100px',
          height: '100px',
          backgroundColor: '#EC5B13',
          borderRadius: '30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 24px auto'
        }}>
          <span style={{ fontSize: '60px' }}>🐾</span>
        </div>
        <h1 style={{
          fontSize: '48px',
          fontWeight: '800',
          color: '#333333',
          marginBottom: '16px'
        }}>
          Perfil Digital para tu <span style={{ color: '#EC5B13' }}>Mascota</span>
        </h1>
        <p style={{
          fontSize: '18px',
          color: '#666666',
          maxWidth: '700px',
          margin: '0 auto',
          lineHeight: '1.5'
        }}>
          Todo lo que necesitas para gestionar la salud y bienestar de tu perro en un solo lugar
        </p>
      </div>

      {/* Lista de funcionalidades (formato alternado) */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '60px 40px' }}>
        {features.map((feature, index) => (
          <div key={index} style={{
            display: 'flex',
            flexDirection: feature.align === 'left' ? 'row' : 'row-reverse',
            alignItems: 'center',
            gap: '60px',
            marginBottom: '80px',
            flexWrap: 'wrap'
          }}>
            {/* Imagen */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <img 
                src={feature.image}
                alt={feature.title}
                style={{
                  width: '100%',
                  borderRadius: '24px',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
                  transition: 'transform 0.3s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              />
            </div>
            
            {/* Texto */}
            <div style={{ flex: 1, minWidth: '300px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '16px'
              }}>
                <span style={{ fontSize: '48px' }}>{feature.icon}</span>
                <h2 style={{
                  fontSize: '32px',
                  fontWeight: '700',
                  color: '#333333',
                  margin: 0
                }}>
                  {feature.title}
                </h2>
              </div>
              <p style={{
                fontSize: '18px',
                color: '#666666',
                lineHeight: '1.6',
                marginBottom: '24px'
              }}>
                {feature.description}
              </p>
              <Link to="/register" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                color: '#EC5B13',
                textDecoration: 'none',
                fontWeight: '600',
                fontSize: '16px'
              }}>
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* CTA Final */}
      <div style={{
        textAlign: 'center',
        padding: '60px 40px',
        backgroundColor: '#EC5B13',
        marginTop: '40px'
      }}>
        <h2 style={{
          fontSize: '32px',
          fontWeight: '700',
          color: '#FFFFFF',
          marginBottom: '16px'
        }}>
          ¿Listo para cuidar a tu mascota?
        </h2>
        <Link to="/register" style={{
          display: 'inline-block',
          backgroundColor: '#FFFFFF',
          color: '#EC5B13',
          padding: '14px 36px',
          borderRadius: '50px',
          textDecoration: 'none',
          fontWeight: '600',
          fontSize: '18px',
          transition: 'all 0.3s ease'
        }}>
          Crear cuenta gratis
        </Link>
      </div>

      {/* Footer */}
      <footer style={{
        padding: '40px 60px',
        textAlign: 'center',
        borderTop: '1px solid #E0E0E0',
        backgroundColor: '#FFFFFF'
      }}>
        <p style={{ fontSize: '14px', color: '#666666' }}>
          © 2026 DogCare. Cuidado integral para tu mascota. 🐾
        </p>
      </footer>
    </div>
  )
}

export default ClienteSaberMas