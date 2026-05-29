// src/services/notificationService.js
import pool from '../config/db.js';

export const NOTIFICATION_TYPES = {
    PET_CREATED: 'mascota_creada',
    APPOINTMENT_CREATED: 'cita_creada',
    APPOINTMENT_CANCELLED: 'cita_cancelada',
    APPOINTMENT_COMPLETED: 'cita_completada',
    ORDER_CREATED: 'pedido_creado',
    PRODUCT_CREATED: 'producto_creado',
    USER_REGISTERED: 'usuario_registrado',
    SYSTEM: 'sistema',
    // Nuevos tipos para cuidado
    CAREGIVER_APPOINTMENT_CREATED: 'cita_cuidado_creada',
    CAREGIVER_APPOINTMENT_CANCELLED: 'cita_cuidado_cancelada',
    CAREGIVER_APPOINTMENT_COMPLETED: 'cita_cuidado_completada'
};

// Variable para almacenar la función de emit (configurada desde index.js)
let emitNotificationFunction = null;

export const setEmitNotification = (emitFunction) => {
    emitNotificationFunction = emitFunction;
};

export const sendNotification = async (userId, message, type, metadata = {}) => {
    try {
        const result = await pool.query(
            `INSERT INTO dogcare.notifications (user_id, message, type, is_read, metadata, created_at)
             VALUES ($1, $2, $3, $4, $5, NOW())
             RETURNING *`,
            [userId, message, type, false, JSON.stringify(metadata)]
        );

        // ✅ Emitir notificación en tiempo real si la función está disponible
        if (emitNotificationFunction && result.rows[0]) {
            emitNotificationFunction(userId, {
                id: result.rows[0].id,
                message: message,
                type: type,
                created_at: result.rows[0].created_at,
                is_read: false
            });
            console.log(`📢 Notificación emitida en tiempo real a usuario ${userId}`);
        }

        return result.rows[0];
    } catch (error) {
        console.error('Error creando notificación:', error);
        return null;
    }
};

export const getUserNotifications = async (user) => {
    try {
        const result = await pool.query(
            `SELECT id, message, type, is_read, metadata, created_at,
                    TO_CHAR(created_at, 'DD/MM/YYYY HH24:MI') as fecha_formateada
             FROM dogcare.notifications 
             WHERE user_id = $1 
             ORDER BY created_at DESC 
             LIMIT 50`,
            [user.id]
        );

        const unreadResult = await pool.query(
            `SELECT COUNT(*) FROM dogcare.notifications 
             WHERE user_id = $1 AND is_read = false`,
            [user.id]
        );

        return {
            notifications: result.rows,
            unreadCount: parseInt(unreadResult.rows[0].count),
            total: result.rows.length
        };
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
};

export const markNotificationAsRead = async (notificationId, user) => {
    const result = await pool.query(
        `UPDATE dogcare.notifications SET is_read = true 
         WHERE id = $1 AND user_id = $2 RETURNING *`,
        [notificationId, user.id]
    );
    return result.rows[0];
};

export const markAllNotificationsAsRead = async (user) => {
    const result = await pool.query(
        `UPDATE dogcare.notifications SET is_read = true 
         WHERE user_id = $1 AND is_read = false RETURNING *`,
        [user.id]
    );
    return { markedCount: result.rows.length };
};

export const removeNotification = async (notificationId, user) => {
    const result = await pool.query(
        `DELETE FROM dogcare.notifications WHERE id = $1 AND user_id = $2 RETURNING *`,
        [notificationId, user.id]
    );
    return result.rows[0];
};

export const clearAllNotifications = async (user) => {
    const result = await pool.query(
        `DELETE FROM dogcare.notifications WHERE user_id = $1 RETURNING *`,
        [user.id]
    );
    return { deletedCount: result.rows.length };
};

// ============ FUNCIONES DE NOTIFICACIÓN POR EVENTO ============

export const notifyPetCreated = async (userId, petName) => {
    return await sendNotification(
        userId,
        `✅ Has registrado a "${petName}" exitosamente`,
        NOTIFICATION_TYPES.PET_CREATED,
        { petName }
    );
};

export const notifyAppointmentCreated = async (userId, petName, date, appointmentId, professionalId = null) => {
    const fecha = new Date(date).toLocaleString();

    // Notificar al cliente
    await sendNotification(
        userId,
        `📅 Cita agendada para "${petName}" el ${fecha}`,
        NOTIFICATION_TYPES.APPOINTMENT_CREATED,
        { petName, date, appointmentId }
    );

    // Notificar al profesional (veterinario)
    if (professionalId) {
        await sendNotification(
            professionalId,
            `📅 Nueva cita veterinaria agendada con "${petName}" el ${fecha}`,
            NOTIFICATION_TYPES.APPOINTMENT_CREATED,
            { petName, date, appointmentId, clienteId: userId, serviceType: 'veterinaria' }
        );
    }
};

export const notifyAppointmentCancelled = async (userId, petName, date, professionalId = null) => {
    const fecha = new Date(date).toLocaleString();

    await sendNotification(
        userId,
        `❌ Cita cancelada para "${petName}" el ${fecha}`,
        NOTIFICATION_TYPES.APPOINTMENT_CANCELLED,
        { petName, date }
    );

    if (professionalId) {
        await sendNotification(
            professionalId,
            `❌ Cita veterinaria cancelada con "${petName}" el ${fecha}`,
            NOTIFICATION_TYPES.APPOINTMENT_CANCELLED,
            { petName, date, serviceType: 'veterinaria' }
        );
    }
};

export const notifyAppointmentCompleted = async (userId, petName, professionalId = null) => {
    await sendNotification(
        userId,
        `✅ La cita de "${petName}" ha sido completada`,
        NOTIFICATION_TYPES.APPOINTMENT_COMPLETED,
        { petName }
    );

    if (professionalId) {
        await sendNotification(
            professionalId,
            `✅ Cita veterinaria con "${petName}" completada exitosamente`,
            NOTIFICATION_TYPES.APPOINTMENT_COMPLETED,
            { petName, serviceType: 'veterinaria' }
        );
    }
};

// ============ NUEVAS FUNCIONES PARA CUIDADORES ============

export const notifyCaregiverAppointmentCreated = async (caregiverId, petName, date, appointmentId, clientId) => {
    const fecha = new Date(date).toLocaleString();

    // Notificar al cuidador
    await sendNotification(
        caregiverId,
        `📅 Nueva cita de cuidado agendada con "${petName}" el ${fecha}`,
        NOTIFICATION_TYPES.CAREGIVER_APPOINTMENT_CREATED,
        { petName, date, appointmentId, clientId, serviceType: 'cuidado' }
    );

    console.log(`📢 Notificación de cuidado enviada al cuidador ${caregiverId}`);
};

export const notifyCaregiverAppointmentCancelled = async (caregiverId, petName, date, clientId) => {
    const fecha = new Date(date).toLocaleString();

    await sendNotification(
        caregiverId,
        `❌ Cita de cuidado cancelada con "${petName}" el ${fecha}`,
        NOTIFICATION_TYPES.CAREGIVER_APPOINTMENT_CANCELLED,
        { petName, date, clientId, serviceType: 'cuidado' }
    );

    console.log(`📢 Notificación de cancelación de cuidado enviada al cuidador ${caregiverId}`);
};

export const notifyCaregiverAppointmentCompleted = async (caregiverId, petName, clientId) => {
    await sendNotification(
        caregiverId,
        `✅ Servicio de cuidado completado para "${petName}"`,
        NOTIFICATION_TYPES.CAREGIVER_APPOINTMENT_COMPLETED,
        { petName, clientId, serviceType: 'cuidado' }
    );

    console.log(`📢 Notificación de cuidado completado enviada al cuidador ${caregiverId}`);
};

// ============ FUNCIONES EXISTENTES ============

export const notifyOrderCreated = async (userId, orderId, total) => {
    await sendNotification(
        userId,
        `🛍️ Pedido #${orderId} creado por $${total.toLocaleString()}`,
        NOTIFICATION_TYPES.ORDER_CREATED,
        { orderId, total }
    );
};

export const notifyProductCreated = async (adminId, productName) => {
    await sendNotification(
        adminId,
        `🆕 Nuevo producto agregado: "${productName}"`,
        NOTIFICATION_TYPES.PRODUCT_CREATED,
        { productName }
    );
};

export const notifyUserRegistered = async (adminId, userName, userId) => {
    await sendNotification(
        adminId,
        `👤 Nuevo usuario registrado: "${userName}"`,
        NOTIFICATION_TYPES.USER_REGISTERED,
        { userName, userId }
    );
};