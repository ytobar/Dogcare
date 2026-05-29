// src/routes/notificationRoutes.js
import express from 'express';
import { verifyToken, authorizeRoles } from '../controllers/authController.js';
import {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    createNotification
} from '../controllers/notificationController.js';

const router = express.Router();

// Todas las rutas de notificaciones requieren autenticación
router.use(verifyToken);

router.get('/', getNotifications);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllAsRead);
router.delete('/:id', deleteNotification);
router.delete('/', deleteAllNotifications);

// Solo admin puede crear notificaciones masivas
router.post('/', authorizeRoles('admin'), createNotification);

export default router;