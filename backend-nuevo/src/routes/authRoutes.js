// src/routes/authRoutes.js
import express from 'express';
import { register, login, verifyToken, authorizeRoles } from '../controllers/authController.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/verify', verifyToken, (req, res) => {
    res.json({ success: true, user: req.user });
});

// Ruta de ejemplo protegida
router.get('/admin-only', verifyToken, authorizeRoles('admin'), (req, res) => {
    res.json({ success: true, message: 'Bienvenido administrador' });
});

export default router;