// src/routes/appointmentRoutes.js
import express from 'express';
import { verifyToken, authorizeRoles } from '../controllers/authController.js';
import {
    createAppointment,
    getAppointments,
    getAppointment,
    updateAppointmentStatus,
    updateAppointment,
    cancelAppointmentController,
    cancelAppointmentPermanently  // ← NUEVA IMPORTACIÓN
} from '../controllers/appointmentController.js';
import pool from '../config/db.js';  // ← IMPORTAR pool para la ruta admin

const router = express.Router();

// Todas las rutas de citas requieren autenticación
router.use(verifyToken);

router.post('/', createAppointment);
router.get('/', getAppointments);
router.get('/:id', getAppointment);
router.put('/:id/status', updateAppointmentStatus);
router.put('/:id', updateAppointment);
router.put('/:id/cancel', cancelAppointmentController);  // Ruta específica para cancelar
router.delete('/:id', cancelAppointmentController);
router.delete('/:id/permanent', cancelAppointmentPermanently);  // ← NUEVA RUTA: Eliminar permanentemente

// Ruta solo para administradores
router.get('/admin/all', authorizeRoles('admin'), async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT a.*, p.name as pet_name, u.name as owner_name, v.name as veterinarian_name
            FROM dogcare.appointments a
            JOIN dogcare.pets p ON a.pet_id = p.id
            JOIN dogcare.users u ON a.user_id = u.id
            LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
            ORDER BY a.appointment_date DESC
        `);
        res.json({ success: true, appointments: result.rows });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

export default router;