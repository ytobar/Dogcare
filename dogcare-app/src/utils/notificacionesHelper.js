// src/utils/notificacionesHelper.js
import api from './api';

// ============ CONEXIÓN CON EL BACKEND ============

// Obtener todas las notificaciones del usuario desde el backend
export const getNotificaciones = async () => {
  try {
    const response = await api.get('/notifications');
    if (response.success) {
      return {
        notifications: response.notifications || [],
        unreadCount: response.unreadCount || 0
      };
    }
    return { notifications: [], unreadCount: 0 };
  } catch (error) {
    console.error('Error obteniendo notificaciones:', error);
    return { notifications: [], unreadCount: 0 };
  }
};

// Crear una nueva notificación en el backend (para admin)
export const crearNotificacion = async (userId, message, type, metadata = {}) => {
  try {
    const response = await api.post('/notifications', { userId, message, type, ...metadata });
    return response.success ? response.notification : null;
  } catch (error) {
    console.error('Error creando notificación:', error);
    return null;
  }
};

// Marcar notificación como leída en el backend
export const marcarComoLeida = async (id) => {
  try {
    const response = await api.put(`/notifications/${id}/read`);
    return response.success;
  } catch (error) {
    console.error('Error marcando como leída:', error);
    return false;
  }
};

// Marcar todas como leídas
export const marcarTodasComoLeidas = async () => {
  try {
    const response = await api.put('/notifications/read-all');
    return response.success;
  } catch (error) {
    console.error('Error marcando todas como leídas:', error);
    return false;
  }
};

// Eliminar notificación
export const eliminarNotificacion = async (id) => {
  try {
    const response = await api.delete(`/notifications/${id}`);
    return response.success;
  } catch (error) {
    console.error('Error eliminando notificación:', error);
    return false;
  }
};

// Eliminar todas las notificaciones
export const eliminarTodasNotificaciones = async () => {
  try {
    const response = await api.delete('/notifications');
    return response.success;
  } catch (error) {
    console.error('Error eliminando todas:', error);
    return false;
  }
};

// Obtener ícono por tipo
export const getIconByTipo = (tipo) => {
  const icons = {
    cita: '📅',
    vacuna: '💉',
    promocion: '🎉',
    sistema: '🐾',
    recordatorio: '⏰',
    exito: '✅',
    error: '❌',
    cita_creada: '📅',
    cita_cancelada: '❌',
    cita_completada: '✅',
    mascota_creada: '🐕',
    pedido_creado: '🛍️',
    producto_creado: '🆕',
    usuario_registrado: '👤',
    bienvenida: '🎉'
  };
  return icons[tipo] || '🔔';
};

// Obtener color por tipo
export const getColorByTipo = (tipo) => {
  const colors = {
    cita: '#2196F3',
    vacuna: '#4CAF50',
    promocion: '#FF9800',
    sistema: '#EC5B13',
    recordatorio: '#9C27B0',
    exito: '#4CAF50',
    error: '#F44336',
    cita_creada: '#2196F3',
    cita_cancelada: '#F44336',
    cita_completada: '#4CAF50',
    mascota_creada: '#4CAF50',
    pedido_creado: '#FF9800',
    producto_creado: '#EC5B13',
    usuario_registrado: '#9C27B0',
    bienvenida: '#4CAF50'
  };
  return colors[tipo] || '#EC5B13';
};

// Notificaciones predefinidas (para usar en el frontend)
export const notificacionesPredefinidas = {
  citaAgendada: (mascotaNombre, fecha, hora) => ({
    tipo: 'cita_creada',
    titulo: 'Cita agendada',
    mensaje: `Cita agendada para ${mascotaNombre} el ${fecha} a las ${hora}`,
    link: '/cliente/mis-citas'
  }),

  citaRecordatorio: (mascotaNombre, fecha, hora) => ({
    tipo: 'recordatorio',
    titulo: 'Recordatorio de cita',
    mensaje: `Mañana tienes una cita con ${mascotaNombre} a las ${hora}`,
    link: '/cliente/mis-citas'
  }),

  vacunaProxima: (mascotaNombre, vacunaNombre, dias) => ({
    tipo: 'vacuna',
    titulo: 'Vacuna próxima',
    mensaje: `${vacunaNombre} de ${mascotaNombre} vence en ${dias} días`,
    link: '/cliente/mis-perros'
  }),

  pedidoEnviado: (numeroPedido) => ({
    tipo: 'pedido_creado',
    titulo: 'Pedido enviado',
    mensaje: `Tu pedido #${numeroPedido} ha sido enviado`,
    link: '/cliente/mis-pedidos'
  }),

  promocionEspecial: (descuento, categoria) => ({
    tipo: 'promocion',
    titulo: '¡Oferta especial!',
    mensaje: `${descuento}% de descuento en ${categoria}`,
    link: '/cliente/tienda'
  })
};