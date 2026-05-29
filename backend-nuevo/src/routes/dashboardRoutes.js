// src/routes/dashboardRoutes.js
import express from 'express';
import { verifyToken, authorizeRoles } from '../controllers/authController.js';
import { getDashboard, getAdminDashboard } from '../controllers/dashboardController.js';

const router = express.Router();

// Todas las rutas de dashboard requieren autenticación
router.use(verifyToken);

// Dashboard para cualquier rol (devuelve data según el rol)
router.get('/', getDashboard);

// Dashboard específico para admin (más detallado)
router.get('/admin', authorizeRoles('admin'), getAdminDashboard);

export default router;