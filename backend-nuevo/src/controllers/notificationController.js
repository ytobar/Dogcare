// src/controllers/notificationController.js
import {
    getUserNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    removeNotification,
    clearAllNotifications,
    sendNotification,
    NOTIFICATION_TYPES
} from '../services/notificationService.js';

// Obtener todas las notificaciones del usuario
export const getNotifications = async (req, res) => {
    try {
        const data = await getUserNotifications(req.user);

        res.json({
            success: true,
            ...data
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Marcar una notificación como leída
export const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const notification = await markNotificationAsRead(id, req.user);

        res.json({
            success: true,
            message: 'Notificación marcada como leída',
            notification
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Marcar todas como leídas
export const markAllAsRead = async (req, res) => {
    try {
        const result = await markAllNotificationsAsRead(req.user);

        res.json({
            success: true,
            message: 'Todas las notificaciones marcadas como leídas',
            ...result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Eliminar una notificación
export const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        await removeNotification(id, req.user);

        res.json({
            success: true,
            message: 'Notificación eliminada'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Eliminar todas las notificaciones
export const deleteAllNotifications = async (req, res) => {
    try {
        const result = await clearAllNotifications(req.user);

        res.json({
            success: true,
            message: 'Todas las notificaciones eliminadas',
            ...result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Crear notificación manual (solo admin)
export const createNotification = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'No tienes permisos para crear notificaciones'
            });
        }

        const { userId, message, type } = req.body;

        if (!userId || !message || !type) {
            return res.status(400).json({
                success: false,
                error: 'Faltan datos: userId, message y type son requeridos'
            });
        }

        const notification = await sendNotification(userId, message, type);

        res.status(201).json({
            success: true,
            message: 'Notificación creada',
            notification
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};