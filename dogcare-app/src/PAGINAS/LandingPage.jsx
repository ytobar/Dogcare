import React from 'react'
import { Link } from 'react-router-dom'

const LandingPage = () => {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath fill='%23EC5B13' fill-opacity='0.08' d='M50,30 L60,40 L50,50 L40,40 L50,30 Z M70,50 L80,60 L70,70 L60,60 L70,50 Z M30,50 L40,60 L30,70 L20,60 L30,50 Z M50,70 L60,80 L50,90 L40,80 L50,70 Z'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'repeat',
      backgroundSize: '45px'
    }}>
      {/* Header - sin cambios */}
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
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '45px',
            height: '45px',
            backgroundColor: '#EC5B13',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{ fontSize: '26px' }}>🐾</span>
          </div>
          <span style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#EC5B13'
          }}>
            DogCare
          </span>
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', gap: '16px' }}>
          <a href="/login" style={{
            padding: '12px 28px',
            borderRadius: '40px',
            textDecoration: 'none',
            backgroundColor: 'transparent',
            color: '#EC5B13',
            border: '2px solid #EC5B13',
            fontWeight: '500'
          }}>
            Iniciar sesión
          </a>
          <a href="/register" style={{
            padding: '12px 28px',
            borderRadius: '40px',
            textDecoration: 'none',
            backgroundColor: '#EC5B13',
            color: '#FFFFFF',
            fontWeight: '500',
            border: 'none'
          }}>
            Registrarse
          </a>
        </div>
      </header>

      {/* Hero Section con imagen de familia y perros */}
<section style={{
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '80px 60px',
  maxWidth: '1400px',
  margin: '0 auto',
  gap: '60px',
  flexWrap: 'wrap'
}}>
  {/* Texto */}
  <div style={{ flex: 1, minWidth: '300px' }}>
    <h1 style={{
      fontSize: '56px',
      fontWeight: '800',
      color: '#333333',
      marginBottom: '24px',
      lineHeight: '1.2'
    }}>
      Cuidado Integral para tu <span style={{ color: '#EC5B13' }}>Mejor Amigo</span>
    </h1>
    <p style={{
      fontSize: '18px',
      color: '#666666',
      lineHeight: '1.6',
      marginBottom: '32px'
    }}>
      DogCare es la plataforma que conecta dueños, veterinarios y cuidadores 
      para garantizar el bienestar de tu mascota. Todo en un solo lugar.
    </p>
    <a href="/register" style={{
      padding: '14px 36px',
      borderRadius: '40px',
      textDecoration: 'none',
      backgroundColor: '#EC5B13',
      color: '#FFFFFF',
      fontWeight: '600',
      display: 'inline-block',
      boxShadow: '0 4px 12px rgba(236, 91, 19, 0.3)',
      transition: 'all 0.3s ease'
    }}>
      Comenzar ahora
    </a>
  </div>
     
    <div className="no-bg-pattern">
    {/* contenido */}
    </div>
  
  {/* Imagen: Familia con varios perros */}
  <div style={{ flex: 1, minWidth: '300px', textAlign: 'center' }}>
    <img 
  src="https://media.istockphoto.com/id/1127488329/es/foto/familia-feliz-gozando-con-su-perro-perdiguero-de-oro-en-el-parque.jpg?s=612x612&w=0&k=20&c=Cht2HPuHQutb3o5W5BnxvO33W4QDjCRIb0I_8h-Qj6c="
  alt="Familia feliz con su perro perdiguero de oro en el parque"
  style={{
    width: '100%',
    maxWidth: '550px',
    borderRadius: '40px',
    objectFit: 'cover',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.3s ease'
  }}
  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
/>
  </div>
</section>

{/* Sección ¿Qué es DogCare? */}
<section style={{
  padding: '80px 60px',
  backgroundColor: 'rgba(255, 255, 255, 0.85)',
  backdropFilter: 'blur(2px)'
}}>
  <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
    {/* Encabezado */}
    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
      <span style={{
        display: 'inline-block',
        backgroundColor: '#EC5B13',
        padding: '8px 20px',
        borderRadius: '40px',
        fontSize: '14px',
        fontWeight: '600',
        color: '#FFFFFF',
        marginBottom: '16px'
      }}>
        CONOCE DOGCARE
      </span>
      <h2 style={{
        fontSize: '42px',
        fontWeight: '700',
        color: '#333333',
        marginBottom: '16px',
        letterSpacing: '-0.5px'
      }}>
        ¿Qué es DogCare?
      </h2>
      <p style={{
        fontSize: '18px',
        color: '#666666',
        maxWidth: '600px',
        margin: '0 auto',
        lineHeight: '1.5'
      }}>
        Una plataforma todo en uno para el cuidado de tu mascota
      </p>
    </div>

    {/* Tarjetas */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      gap: '32px'
    }}>

      {/* Tarjeta 1 - Perfil Digital (Cliente) */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '28px',
        padding: '0 0 32px 0',
        textAlign: 'center',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
        transition: 'all 0.3s ease',
        border: '1px solid rgba(236, 91, 19, 0.1)',
        cursor: 'pointer',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '200px',
          backgroundColor: '#FEF3E8',
          overflow: 'hidden'
        }}>
          <img 
            src="https://media.istockphoto.com/id/1372099513/es/foto/foto-de-un-apuesto-joven-sentado-con-su-border-collie-en-la-sala-de-estar-y-usando-su-tel%C3%A9fono.jpg?s=612x612&w=0&k=20&c=pboApC-6HIaVjNXZMDRpCfk8ZnHk3kndPIe1JtDJofc="
            alt="Persona con border collie usando teléfono"
            style={{
              width: '100%',
              height: '200px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '24px 24px 0 24px' }}>
          <h3 style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#333333',
            marginBottom: '12px'
          }}>
            Perfil Digital
          </h3>
          <p style={{
            fontSize: '16px',
            color: '#666666',
            lineHeight: '1.6',
            marginBottom: '24px'
          }}>
            Registra a tus perros, guarda su historial médico, vacunas y citas en un solo lugar.
          </p>
          <Link to="/saber-mas/cliente" style={{ textDecoration: 'none' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: '#EC5B13',
              fontWeight: '600',
              fontSize: '15px',
              paddingBottom: '8px'
            }}>
              Saber más →
            </div>
          </Link>
        </div>
      </div>

      {/* Tarjeta 2 - Veterinarios (destacada) */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '28px',
        padding: '0 0 32px 0',
        textAlign: 'center',
        boxShadow: '0 12px 32px rgba(236, 91, 19, 0.15)',
        transition: 'all 0.3s ease',
        border: '1px solid rgba(236, 91, 19, 0.3)',
        transform: 'translateY(-8px)',
        cursor: 'pointer',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '200px',
          backgroundColor: '#FEF3E8',
          overflow: 'hidden'
        }}>
          <img 
            src="https://cdn.nubika.es/wp-content/uploads/2022/07/funciones-veterinarios.jpg"
            alt="Veterinario con perro"
            style={{
              width: '100%',
              height: '200px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '24px 24px 0 24px' }}>
          <h3 style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#333333',
            marginBottom: '12px'
          }}>
            Veterinarios
          </h3>
          <p style={{
            fontSize: '16px',
            color: '#666666',
            lineHeight: '1.6',
            marginBottom: '24px'
          }}>
            Encuentra profesionales verificados, agenda citas y recibe diagnósticos confiables.
          </p>
          <Link to="/saber-mas/veterinario" style={{ textDecoration: 'none' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: '#EC5B13',
              fontWeight: '600',
              fontSize: '15px',
              paddingBottom: '8px'
            }}>
              Saber más →
            </div>
          </Link>
        </div>
      </div>

      {/* Tarjeta 3 - Cuidadores */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '28px',
        padding: '0 0 32px 0',
        textAlign: 'center',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
        transition: 'all 0.3s ease',
        border: '1px solid rgba(236, 91, 19, 0.1)',
        cursor: 'pointer',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '200px',
          backgroundColor: '#FEF3E8',
          overflow: 'hidden'
        }}>
          <img 
            src="https://img.freepik.com/fotos-premium/cortar-unas-perro-corgi-mujer-veterinaria-clinica-veterinaria-o-salon-limpieza_695242-12283.jpg"
            alt="Veterinaria cuidando a perro corgi"
            style={{
              width: '100%',
              height: '200px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '24px 24px 0 24px' }}>
          <h3 style={{
            fontSize: '24px',
            fontWeight: '700',
            color: '#333333',
            marginBottom: '12px'
          }}>
            Cuidadores
          </h3>
          <p style={{
            fontSize: '16px',
            color: '#666666',
            lineHeight: '1.6',
            marginBottom: '24px'
          }}>
            Contrata paseadores y cuidadores con reseñas reales de otros dueños.
          </p>
          <Link to="/saber-mas/cuidador" style={{ textDecoration: 'none' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: '#EC5B13',
              fontWeight: '600',
              fontSize: '15px',
              paddingBottom: '8px'
            }}>
              Saber más →
            </div>
          </Link>
        </div>
      </div>
    </div>

    {/* Botón central */}
    <div style={{ textAlign: 'center', marginTop: '48px' }}>
      <Link to="/register" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        backgroundColor: '#EC5B13',
        color: '#FFFFFF',
        padding: '14px 32px',
        borderRadius: '50px',
        textDecoration: 'none',
        fontWeight: '600',
        fontSize: '16px',
        boxShadow: '0 4px 12px rgba(236, 91, 19, 0.3)',
        transition: 'all 0.3s ease'
      }}>
        Comienza ahora
        <span style={{ fontSize: '18px' }}>→</span>
      </Link>
    </div>
  </div>
</section>

{/* Sección Servicios */}
<section style={{
  padding: '80px 60px',
  backgroundColor: 'rgba(254, 243, 232, 0.9)'
}}>
  <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
    {/* Encabezado */}
    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
      <span style={{
        display: 'inline-block',
        backgroundColor: '#EC5B13',
        padding: '8px 20px',
        borderRadius: '40px',
        fontSize: '14px',
        fontWeight: '600',
        color: '#FFFFFF',
        marginBottom: '16px'
      }}>
        SERVICIOS INTEGRALES
      </span>
      <h2 style={{
        fontSize: '42px',
        fontWeight: '700',
        color: '#333333',
        marginBottom: '16px',
        letterSpacing: '-0.5px'
      }}>
        Servicios que encontrarás
      </h2>
      <p style={{
        fontSize: '18px',
        color: '#666666',
        maxWidth: '600px',
        margin: '0 auto',
        lineHeight: '1.5'
      }}>
        Todo lo que necesitas para el bienestar de tu mascota
      </p>
    </div>

    {/* Grid de servicios con imágenes */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
      gap: '28px'
    }}>

      {/* Servicio 1 - Citas Veterinarias */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer'
      }}>
        <div style={{ height: '180px', overflow: 'hidden' }}>
          <img 
            src="https://www.canecorsobarcelona.com/wp-content/uploads/2023/03/primera-cita-veterinaria-en-perros.jpg"
            alt="Cita veterinaria"
            style={{
              width: '100%',
              height: '180px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '28px' }}>🏥</span>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#333333',
              margin: 0
            }}>
              Citas Veterinarias
            </h3>
          </div>
          <p style={{
            fontSize: '14px',
            color: '#666666',
            lineHeight: '1.5',
            margin: 0
          }}>
            Consulta y emergencias 24/7 con profesionales verificados.
          </p>
        </div>
      </div>

      {/* Servicio 2 - Tienda Online */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer'
      }}>
        <div style={{ height: '180px', overflow: 'hidden' }}>
          <img 
            src="https://thumbs.dreamstime.com/b/tienda-online-de-mascotas-concepto-compras-para-perros-425601889.jpg"
            alt="Tienda online de mascotas"
            style={{
              width: '100%',
              height: '180px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '28px' }}>🛒</span>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#333333',
              margin: 0
            }}>
              Tienda Online
            </h3>
          </div>
          <p style={{
            fontSize: '14px',
            color: '#666666',
            lineHeight: '1.5',
            margin: 0
          }}>
            Alimentos premium, juguetes, accesorios y más para tu mascota.
          </p>
        </div>
      </div>

      {/* Servicio 3 - Reportes Médicos */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer'
      }}>
        <div style={{ height: '180px', overflow: 'hidden' }}>
          <img 
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR76FXVvelWaQlpeJIMFhGsQjaNcOkol6Kh7A&s"
            alt="Reportes médicos"
            style={{
              width: '100%',
              height: '180px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '28px' }}>📊</span>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#333333',
              margin: 0
            }}>
              Reportes Médicos
            </h3>
          </div>
          <p style={{
            fontSize: '14px',
            color: '#666666',
            lineHeight: '1.5',
            margin: 0
          }}>
            Exporta historial clínico en PDF y Excel fácilmente.
          </p>
        </div>
      </div>

      {/* Servicio 4 - Guías de Auxilio */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer'
      }}>
        <div style={{ height: '180px', overflow: 'hidden' }}>
          <img 
            src="https://postgradoveterinaria.com/wp-content/uploads/primeros-auxilios-para-animales.jpg"
            alt="Guías de primeros auxilios"
            style={{
              width: '100%',
              height: '180px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '28px' }}>📚</span>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#333333',
              margin: 0
            }}>
              Guías de Auxilio
            </h3>
          </div>
          <p style={{
            fontSize: '14px',
            color: '#666666',
            lineHeight: '1.5',
            margin: 0
          }}>
            Primeros auxilios validados por veterinarios expertos.
          </p>
        </div>
      </div>

      {/* Servicio 5 - Recordatorios */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer'
      }}>
        <div style={{ height: '180px', overflow: 'hidden' }}>
          <img 
            src="https://images.unsplash.com/photo-1506784365847-bbad939e9335?w=400&h=180&fit=crop"
            alt="Recordatorios"
            style={{
              width: '100%',
              height: '180px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '28px' }}>💊</span>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#333333',
              margin: 0
            }}>
              Recordatorios
            </h3>
          </div>
          <p style={{
            fontSize: '14px',
            color: '#666666',
            lineHeight: '1.5',
            margin: 0
          }}>
            Vacunas, desparasitaciones y citas programadas.
          </p>
        </div>
      </div>

      {/* Servicio 6 - Cuidadores Verificados */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer'
      }}>
        <div style={{ height: '180px', overflow: 'hidden' }}>
          <img 
            src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=180&fit=crop"
            alt="Cuidador con perros"
            style={{
              width: '100%',
              height: '180px',
              objectFit: 'cover',
              transition: 'transform 0.3s ease'
            }}
          />
        </div>
        <div style={{ padding: '20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <span style={{ fontSize: '28px' }}>🏆</span>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#333333',
              margin: 0
            }}>
              Cuidadores Verificados
            </h3>
          </div>
          <p style={{
            fontSize: '14px',
            color: '#666666',
            lineHeight: '1.5',
            margin: 0
          }}>
            Profesionales con reseñas reales de otros dueños.
          </p>
        </div>
      </div>
    </div>

    {/* Botón central */}
    <div style={{ textAlign: 'center', marginTop: '48px' }}>
      <a href="/register" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        backgroundColor: '#EC5B13',
        color: '#FFFFFF',
        padding: '14px 32px',
        borderRadius: '50px',
        textDecoration: 'none',
        fontWeight: '600',
        fontSize: '16px',
        boxShadow: '0 4px 12px rgba(236, 91, 19, 0.3)',
        transition: 'all 0.3s ease'
      }}>
        Comienza ahora
        <span style={{ fontSize: '18px' }}>→</span>
      </a>
    </div>
  </div>
</section>

      {/* Footer */}
      <footer style={{
        padding: '40px 60px',
        textAlign: 'center',
        borderTop: '1px solid #E0E0E0',
        backgroundColor: '#FFFFFF'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '32px',
          marginBottom: '24px',
          flexWrap: 'wrap'
        }}>
          <a href="#" style={{ color: '#666666', textDecoration: 'none' }}>Sobre nosotros</a>
          <a href="#" style={{ color: '#666666', textDecoration: 'none' }}>Términos y condiciones</a>
          <a href="#" style={{ color: '#666666', textDecoration: 'none' }}>Política de privacidad</a>
          <a href="#" style={{ color: '#666666', textDecoration: 'none' }}>Contacto</a>
        </div>
        <p style={{ fontSize: '14px', color: '#666666' }}>© 2026 DogCare. Cuidado integral para tu mascota. 🐾</p>
      </footer>
    </div>
  )
}

export default LandingPage