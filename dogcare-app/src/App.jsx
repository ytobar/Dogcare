// src/App.jsx
import React from 'react'
import { Routes, Route } from 'react-router-dom'
import LandingPage from './PAGINAS/LandingPage'
import Login from './PAGINAS/Autenticacion/Login'
import Register from './PAGINAS/Autenticacion/Register'
import VerificacionCorreo from './PAGINAS/Autenticacion/VerificacionCorreo'
import RecuperarContraseña from './PAGINAS/Autenticacion/RecuperarContraseña'
import ProtectedRoute from './components/ProtectedRoute'

// Páginas públicas Saber Más
import ClienteSaberMas from './PAGINAS/Cliente/ClienteSaberMas'
import VeterinarioSaberMas from './PAGINAS/Veterinario/VeterinarioSaberMas'
import CuidadorSaberMas from './PAGINAS/Cuidador/CuidadorSaberMas'

// Layouts
import ClienteLayout from './components/ClienteLayout'
import VeterinarioLayout from './components/VeterinarioLayout'
import CuidadorLayout from './components/CuidadorLayout'
import AdminLayout from './components/AdminLayout'

// Cliente
import ClienteDashboard from './PAGINAS/Cliente/Dashboard'
import MisPerros from './PAGINAS/Cliente/MisPerros'
import RegistrarMascota from './PAGINAS/Cliente/RegistrarMascota'
import PerfilMascota from './PAGINAS/Cliente/PerfilMascota'
import MisCitas from './PAGINAS/Cliente/MisCitas'
import AgendarCita from './PAGINAS/Cliente/AgendarCita'
import DetalleCita from './PAGINAS/Cliente/DetalleCita'
import Tienda from './PAGINAS/Cliente/Tienda'
import Checkout from './PAGINAS/Cliente/Checkout'
import PerfilCliente from './PAGINAS/Cliente/PerfilCliente'
import MisPedidos from './PAGINAS/Cliente/MisPedidos'
import ReportesMedicos from './PAGINAS/Cliente/ReportesMedicos'
import GuiasPrimerosAuxilios from './PAGINAS/Cliente/GuiasPrimerosAuxilios'

// Veterinario
import DashboardVeterinario from './PAGINAS/Veterinario/DashboardVeterinario'
import BuscarPacientes from './PAGINAS/Veterinario/BuscarPacientes'
import PerfilMascotaVet from './PAGINAS/Veterinario/PerfilMascotaVet'
import NuevoDiagnostico from './PAGINAS/Veterinario/NuevoDiagnostico'
import DetalleDiagnostico from './PAGINAS/Veterinario/DetalleDiagnostico'
import EditarDiagnostico from './PAGINAS/Veterinario/EditarDiagnostico'
import AgendaVeterinaria from './PAGINAS/Veterinario/AgendaVeterinaria'
import GestionGuias from './PAGINAS/Veterinario/GestionGuias'
import CrearGuia from './PAGINAS/Veterinario/CrearGuia'
import EditarGuia from './PAGINAS/Veterinario/EditarGuia'
import PerfilVeterinario from './PAGINAS/Veterinario/PerfilVeterinario'
import EstadisticasVeterinario from './PAGINAS/Veterinario/EstadisticasVeterinario'
import NuevaCitaVeterinario from './PAGINAS/Veterinario/NuevaCitaVeterinario'
// ✅ IMPORTAR EL NUEVO COMPONENTE
import CitasPendientes from './PAGINAS/Veterinario/CitasPendientes'

// Cuidador
import DashboardCuidador from './PAGINAS/Cuidador/DashboardCuidador'
import MisServicios from './PAGINAS/Cuidador/MisServicios'
import CrearServicio from './PAGINAS/Cuidador/CrearServicio'
import EditarServicio from './PAGINAS/Cuidador/EditarServicio'
import ServiciosContratados from './PAGINAS/Cuidador/ServiciosContratados'
import RegistrarActividad from './PAGINAS/Cuidador/RegistrarActividad'
import ConfirmacionReporte from './PAGINAS/Cuidador/ConfirmacionReporte'
import HistorialActividades from './PAGINAS/Cuidador/HistorialActividades'
import DetalleReporte from './PAGINAS/Cuidador/DetalleReporte'
import CalendarioDisponibilidad from './PAGINAS/Cuidador/CalendarioDisponibilidad'
import PerfilCuidador from './PAGINAS/Cuidador/PerfilCuidador'
import ReseñasClientes from './PAGINAS/Cuidador/ReseñasClientes'

// Administrador
import DashboardAdmin from './PAGINAS/Administrador/DashboardAdmin'
import GestionUsuarios from './PAGINAS/Administrador/GestionUsuarios'
import DetalleUsuarioCliente from './PAGINAS/Administrador/DetalleUsuarioCliente'
import DetalleUsuarioVeterinario from './PAGINAS/Administrador/DetalleUsuarioVeterinario'
import DetalleUsuarioCuidador from './PAGINAS/Administrador/DetalleUsuarioCuidador'
import DetalleUsuarioAdmin from './PAGINAS/Administrador/DetalleUsuarioAdmin'
import GestionProductos from './PAGINAS/Administrador/GestionProductos'
import ModeracionGuias from './PAGINAS/Administrador/ModeracionGuias'
import Finanzas from './PAGINAS/Administrador/Finanzas'
import GestionPagos from './PAGINAS/Administrador/GestionPagos'
import ConfigurarComisiones from './PAGINAS/Administrador/ConfigurarComisiones'
import Facturacion from './PAGINAS/Administrador/Facturacion'
import ExportarFinanzas from './PAGINAS/Administrador/ExportarFinanzas'
import ReportesEstadisticas from './PAGINAS/Administrador/ReportesEstadisticas'
import ConfiguracionGeneral from './PAGINAS/Administrador/ConfiguracionGeneral'
import BandejaMensajes from './PAGINAS/Administrador/BandejaMensajes'
import PerfilAdmin from './PAGINAS/Administrador/PerfilAdmin'

function App() {
  return (
    <Routes>
      {/* Páginas públicas */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/saber-mas/cliente" element={<ClienteSaberMas />} />
      <Route path="/saber-mas/veterinario" element={<VeterinarioSaberMas />} />
      <Route path="/saber-mas/cuidador" element={<CuidadorSaberMas />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verificacion" element={<VerificacionCorreo />} />
      <Route path="/recuperar" element={<RecuperarContraseña />} />

      {/* Cliente */}
      <Route path="/cliente" element={
        <ProtectedRoute allowedRoles={['cliente']}>
          <ClienteLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<ClienteDashboard />} />
        <Route path="mis-perros" element={<MisPerros />} />
        <Route path="registrar-mascota" element={<RegistrarMascota />} />
        <Route path="editar-mascota/:id" element={<RegistrarMascota />} />
        <Route path="perfil-mascota/:id" element={<PerfilMascota />} />
        <Route path="mis-citas" element={<MisCitas />} />
        <Route path="agendar-cita" element={<AgendarCita />} />
        <Route path="detalle-cita/:id" element={<DetalleCita />} />
        <Route path="tienda" element={<Tienda />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="perfil" element={<PerfilCliente />} />
        <Route path="mis-pedidos" element={<MisPedidos />} />
        <Route path="reportes-medicos" element={<ReportesMedicos />} />
        <Route path="guias-primeros-auxilios" element={<GuiasPrimerosAuxilios />} />
      </Route>

      {/* Veterinario */}
      <Route path="/veterinario" element={
        <ProtectedRoute allowedRoles={['veterinario']}>
          <VeterinarioLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<DashboardVeterinario />} />
        <Route path="buscar-pacientes" element={<BuscarPacientes />} />
        <Route path="perfil-mascota/:id" element={<PerfilMascotaVet />} />
        <Route path="nuevo-diagnostico/:id" element={<NuevoDiagnostico />} />
        <Route path="detalle-diagnostico/:id" element={<DetalleDiagnostico />} />
        <Route path="editar-diagnostico/:id" element={<EditarDiagnostico />} />
        <Route path="agenda" element={<AgendaVeterinaria />} />
        <Route path="citas-pendientes" element={<CitasPendientes />} /> {/* ✅ NUEVA RUTA */}
        <Route path="gestion-guias" element={<GestionGuias />} />
        <Route path="crear-guia" element={<CrearGuia />} />
        <Route path="editar-guia/:id" element={<EditarGuia />} />
        <Route path="perfil" element={<PerfilVeterinario />} />
        <Route path="estadisticas" element={<EstadisticasVeterinario />} />
        <Route path="nueva-cita" element={<NuevaCitaVeterinario />} />
      </Route>

      {/* Cuidador */}
      <Route path="/cuidador" element={
        <ProtectedRoute allowedRoles={['cuidador']}>
          <CuidadorLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<DashboardCuidador />} />
        <Route path="mis-servicios" element={<MisServicios />} />
        <Route path="crear-servicio" element={<CrearServicio />} />
        <Route path="editar-servicio/:id" element={<EditarServicio />} />
        <Route path="servicios-contratados" element={<ServiciosContratados />} />
        <Route path="registrar-actividad" element={<RegistrarActividad />} />
        <Route path="confirmacion-reporte" element={<ConfirmacionReporte />} />
        <Route path="historial-actividades" element={<HistorialActividades />} />
        <Route path="detalle-reporte/:id" element={<DetalleReporte />} />
        <Route path="calendario-disponibilidad" element={<CalendarioDisponibilidad />} />
        <Route path="perfil" element={<PerfilCuidador />} />
        <Route path="resenas" element={<ReseñasClientes />} />
        <Route path="resenas-clientes" element={<ReseñasClientes />} />
      </Route>

      {/* Administrador - RUTAS CORREGIDAS */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<DashboardAdmin />} />
        <Route path="gestion-usuarios" element={<GestionUsuarios />} />
        {/* ✅ RUTAS DE DETALLE DE USUARIO - INCLUYENDO ADMIN */}
        <Route path="detalle-usuario/cliente/:id" element={<DetalleUsuarioCliente />} />
        <Route path="detalle-usuario/veterinario/:id" element={<DetalleUsuarioVeterinario />} />
        <Route path="detalle-usuario/cuidador/:id" element={<DetalleUsuarioCuidador />} />
        <Route path="detalle-usuario/admin/:id" element={<DetalleUsuarioAdmin />} />
        {/* Ruta comodín por si acaso */}
        <Route path="detalle-usuario/:rol/:id" element={<DetalleUsuarioCliente />} />

        <Route path="moderacion-guias" element={<ModeracionGuias />} />
        <Route path="finanzas" element={<Finanzas />} />
        <Route path="gestion-pagos" element={<GestionPagos />} />
        <Route path="configurar-comisiones" element={<ConfigurarComisiones />} />
        <Route path="facturacion" element={<Facturacion />} />
        <Route path="exportar-finanzas" element={<ExportarFinanzas />} />
        <Route path="reportes-estadisticas" element={<ReportesEstadisticas />} />
        <Route path="configuracion-general" element={<ConfiguracionGeneral />} />
        <Route path="bandeja-mensajes" element={<BandejaMensajes />} />
        <Route path="perfil" element={<PerfilAdmin />} />
        <Route path="gestion-productos" element={<GestionProductos />} />
      </Route>
    </Routes>
  )
}

export default App