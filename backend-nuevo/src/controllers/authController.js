// src/controllers/authController.js
import jwt from 'jsonwebtoken';
import { registerUser, loginUser } from '../services/authService.js';
import pool from '../config/db.js';

export const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        console.log('📝 Registro:', { name, email, role });

        const { token, user } = await registerUser(name, email, password, role);

        // ✅ NOTIFICACIÓN: Avisar a los administradores sobre nuevo registro
        try {
            const adminsResult = await pool.query(
                `SELECT id FROM dogcare.users WHERE role = 'admin'`
            );

            const { sendNotification } = await import('../services/notificationService.js');

            for (const admin of adminsResult.rows) {
                await sendNotification(
                    admin.id,
                    `👤 Nuevo usuario registrado: "${name}" (${email}) - Rol: ${role || 'cliente'}`,
                    'nuevo_usuario',
                    { userId: user.id, userName: name, userEmail: email, userRole: role }
                );
            }

            // Notificación de bienvenida al nuevo usuario
            await sendNotification(
                user.id,
                `🎉 ¡Bienvenido a DogCare, ${name}! Completa tu perfil para comenzar a disfrutar de todos los servicios.`,
                'bienvenida',
                { userId: user.id }
            );
        } catch (notifError) {
            console.log('⚠️ Error enviando notificaciones:', notifError.message);
            // No interrumpir el registro si fallan las notificaciones
        }

        res.status(201).json({
            success: true,
            message: 'Registro exitoso',
            token,
            user
        });
    } catch (error) {
        console.error('❌ Error en registro:', error.message);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('🔐 Login intentado:', email);

        const { token, user } = await loginUser(email, password);

        res.json({
            success: true,
            token,
            user
        });
    } catch (error) {
        console.error('❌ Error en login:', error.message);
        res.status(401).json({
            success: false,
            error: error.message || 'Credenciales incorrectas'
        });
    }
};

export const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    console.log('🔍 verifyToken - Header:', authHeader ? 'Presente' : 'Ausente');

    if (!authHeader) {
        return res.status(401).json({ success: false, error: 'Token requerido' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('✅ Token decodificado:', decoded);
        req.user = decoded;
        next();
    } catch (error) {
        console.error('❌ Error verificando token:', error.message);
        return res.status(401).json({
            success: false,
            error: 'Token inválido o expirado'
        });
    }
};

export const authorizeRoles = (...rolesPermitidos) => {
    return (req, res, next) => {
        console.log('🔐 authorizeRoles - Roles permitidos:', rolesPermitidos);
        console.log('🔐 authorizeRoles - Rol del usuario:', req.user?.role);
        console.log('🔐 authorizeRoles - Usuario completo:', req.user);

        if (!req.user) {
            console.log('❌ No hay usuario en req');
            return res.status(401).json({
                success: false,
                error: 'No autenticado'
            });
        }

        if (!rolesPermitidos.includes(req.user.role)) {
            console.log(`❌ Rol ${req.user.role} no autorizado. Roles necesarios: ${rolesPermitidos}`);
            return res.status(403).json({
                success: false,
                error: 'No tienes permisos para acceder a este recurso'
            });
        }

        console.log('✅ Autorización exitosa');
        next();
    };
};