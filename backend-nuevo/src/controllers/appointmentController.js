// src/controllers/appointmentController.js
import pool from '../config/db.js';
import {
    notifyAppointmentCreated,
    notifyAppointmentCancelled,
    notifyAppointmentCompleted,
    notifyCaregiverAppointmentCreated,
    notifyCaregiverAppointmentCancelled,
    notifyCaregiverAppointmentCompleted
} from '../services/notificationService.js';

// Crear una nueva cita
export const createAppointment = async (req, res) => {
    try {
        const { user_id, pet_id, service_type, appointment_date, notes, veterinario_id, status } = req.body;
        const userId = req.user.id;

        console.log('📝 Creando cita:', req.body);
        console.log('📝 Tipo de servicio:', service_type);

        // Validar campos requeridos
        if (!pet_id || !service_type || !appointment_date) {
            return res.status(400).json({
                success: false,
                error: 'Faltan campos requeridos: pet_id, service_type, appointment_date'
            });
        }

        // Usar user_id del body o del token
        const finalUserId = user_id || userId;

        // Si es cita de cuidado y no se envió veterinario_id, asignar un cuidador automáticamente
        let finalVeterinarioId = veterinario_id || null;
        if (service_type === 'cuidado' && !finalVeterinarioId) {
            const caregiverResult = await pool.query(
                `SELECT id FROM dogcare.users WHERE role = 'cuidador' LIMIT 1`
            );
            if (caregiverResult.rows[0]) {
                finalVeterinarioId = caregiverResult.rows[0].id;
                console.log(`🧹 Cuidador asignado automáticamente: ${finalVeterinarioId}`);
            }
        }

        const result = await pool.query(
            `INSERT INTO dogcare.appointments 
             (user_id, pet_id, service_type, appointment_date, notes, veterinario_id, status, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
             RETURNING *`,
            [finalUserId, pet_id, service_type, appointment_date, notes || null, finalVeterinarioId, status || 'pendiente']
        );

        const newAppointment = result.rows[0];

        // Obtener nombre de la mascota para la notificación
        const petResult = await pool.query('SELECT name FROM dogcare.pets WHERE id = $1', [pet_id]);
        const petName = petResult.rows[0]?.name || 'tu mascota';

        // ✅ NOTIFICACIÓN según el tipo de servicio
        if (service_type === 'veterinaria') {
            // Para veterinario
            await notifyAppointmentCreated(
                finalUserId,
                petName,
                appointment_date,
                newAppointment.id,
                finalVeterinarioId
            );
            console.log(`📢 Notificación veterinaria enviada`);
        } else if (service_type === 'cuidado') {
            // Notificar al cliente
            await notifyAppointmentCreated(
                finalUserId,
                petName,
                appointment_date,
                newAppointment.id,
                null
            );

            // Notificar al cuidador específicamente
            if (finalVeterinarioId) {
                await notifyCaregiverAppointmentCreated(
                    finalVeterinarioId,
                    petName,
                    appointment_date,
                    newAppointment.id,
                    finalUserId
                );
                console.log(`📢 Notificación de cuidado enviada al cuidador ${finalVeterinarioId}`);
            }
        }

        console.log('✅ Cita creada:', newAppointment);

        res.status(201).json({
            success: true,
            message: 'Cita agendada exitosamente',
            appointment: newAppointment
        });
    } catch (error) {
        console.error('❌ Error creando cita:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Obtener todas las citas del usuario autenticado (MODIFICADO para incluir nombre del veterinario)
export const getAppointments = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        let query;
        let params;

        if (userRole === 'admin') {
            query = `
                SELECT a.*, p.name as pet_name, 
                       v.name as veterinario_nombre,
                       TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                       TO_CHAR(a.appointment_date, 'HH24:MI') as hora
                FROM dogcare.appointments a
                JOIN dogcare.pets p ON a.pet_id = p.id
                LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
                ORDER BY a.appointment_date DESC
            `;
            params = [];
        } else if (userRole === 'veterinario') {
            query = `
                SELECT a.*, p.name as pet_name, 
                       u.name as cliente_nombre,
                       TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                       TO_CHAR(a.appointment_date, 'HH24:MI') as hora
                FROM dogcare.appointments a
                JOIN dogcare.pets p ON a.pet_id = p.id
                JOIN dogcare.users u ON a.user_id = u.id
                WHERE a.veterinario_id = $1
                ORDER BY a.appointment_date DESC
            `;
            params = [userId];
        } else if (userRole === 'cuidador') {
            query = `
                SELECT a.*, p.name as pet_name, 
                       u.name as cliente_nombre,
                       TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                       TO_CHAR(a.appointment_date, 'HH24:MI') as hora
                FROM dogcare.appointments a
                JOIN dogcare.pets p ON a.pet_id = p.id
                JOIN dogcare.users u ON a.user_id = u.id
                WHERE a.veterinario_id = $1 AND a.service_type = 'cuidado'
                ORDER BY a.appointment_date DESC
            `;
            params = [userId];
        } else {
            // Cliente: incluir nombre del veterinario
            query = `
                SELECT a.*, p.name as pet_name, 
                       v.name as veterinario_nombre,
                       TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                       TO_CHAR(a.appointment_date, 'HH24:MI') as hora
                FROM dogcare.appointments a
                JOIN dogcare.pets p ON a.pet_id = p.id
                LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
                WHERE a.user_id = $1
                ORDER BY a.appointment_date DESC
            `;
            params = [userId];
        }

        const result = await pool.query(query, params);

        res.json({
            success: true,
            appointments: result.rows
        });
    } catch (error) {
        console.error('❌ Error obteniendo citas:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// Obtener una cita específica
export const getAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        let query;
        let params = [id];

        if (userRole === 'admin') {
            query = `
                SELECT a.*, p.name as pet_name, p.breed, p.photo,
                       u.name as owner_name, u.email as owner_email, u.phone as owner_phone,
                       v.name as veterinarian_name,
                       TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                       TO_CHAR(a.appointment_date, 'HH24:MI') as hora
                FROM dogcare.appointments a
                JOIN dogcare.pets p ON a.pet_id = p.id
                JOIN dogcare.users u ON a.user_id = u.id
                LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
                WHERE a.id = $1
            `;
        } else if (userRole === 'veterinario') {
            query = `
                SELECT a.*, p.name as pet_name, p.breed, p.photo,
                       u.name as owner_name, u.email as owner_email, u.phone as owner_phone,
                       v.name as veterinarian_name,
                       TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                       TO_CHAR(a.appointment_date, 'HH24:MI') as hora
                FROM dogcare.appointments a
                JOIN dogcare.pets p ON a.pet_id = p.id
                JOIN dogcare.users u ON a.user_id = u.id
                LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
                WHERE a.id = $1 AND a.veterinario_id = $2
            `;
            params = [id, userId];
        } else if (userRole === 'cuidador') {
            query = `
                SELECT a.*, p.name as pet_name, p.breed, p.photo,
                       u.name as owner_name, u.email as owner_email, u.phone as owner_phone,
                       v.name as veterinarian_name,
                       TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                       TO_CHAR(a.appointment_date, 'HH24:MI') as hora
                FROM dogcare.appointments a
                JOIN dogcare.pets p ON a.pet_id = p.id
                JOIN dogcare.users u ON a.user_id = u.id
                LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
                WHERE a.id = $1 AND a.veterinario_id = $2 AND a.service_type = 'cuidado'
            `;
            params = [id, userId];
        } else {
            query = `
                SELECT a.*, p.name as pet_name, p.breed, p.photo,
                       u.name as owner_name, u.email as owner_email, u.phone as owner_phone,
                       v.name as veterinarian_name,
                       TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                       TO_CHAR(a.appointment_date, 'HH24:MI') as hora
                FROM dogcare.appointments a
                JOIN dogcare.pets p ON a.pet_id = p.id
                JOIN dogcare.users u ON a.user_id = u.id
                LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
                WHERE a.id = $1 AND a.user_id = $2
            `;
            params = [id, userId];
        }

        const result = await pool.query(query, params);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Cita no encontrada'
            });
        }

        res.json({
            success: true,
            appointment: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error obteniendo cita:', error);
        res.status(404).json({
            success: false,
            error: error.message
        });
    }
};

// Actualizar estado de una cita (cancelar, confirmar, completar)
export const updateAppointmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const userId = req.user.id;
        const userRole = req.user.role;

        console.log(`📝 Actualizando estado de cita ${id} a ${status}`);

        // Verificar si la cita existe
        const checkResult = await pool.query(
            `SELECT a.*, p.name as pet_name, a.service_type
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             WHERE a.id = $1`,
            [id]
        );

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Cita no encontrada'
            });
        }

        const cita = checkResult.rows[0];
        const petName = cita.pet_name || 'tu mascota';
        const serviceType = cita.service_type;

        // Si es veterinario, puede actualizar citas asignadas a él
        if (userRole === 'veterinario') {
            if (cita.veterinario_id !== userId) {
                return res.status(403).json({
                    success: false,
                    error: 'No tienes permisos para modificar esta cita'
                });
            }

            const result = await pool.query(
                `UPDATE dogcare.appointments 
                 SET status = $1
                 WHERE id = $2 AND veterinario_id = $3
                 RETURNING *`,
                [status, id, userId]
            );

            // ✅ NOTIFICACIÓN según el tipo de servicio
            if (status === 'completada') {
                if (serviceType === 'cuidado') {
                    await notifyCaregiverAppointmentCompleted(userId, petName, cita.user_id);
                } else {
                    await notifyAppointmentCompleted(cita.user_id, petName, userId);
                }
            }

            return res.json({
                success: true,
                message: 'Estado actualizado exitosamente',
                appointment: result.rows[0]
            });
        }

        // Si es cuidador, puede actualizar citas de cuidado asignadas a él
        if (userRole === 'cuidador') {
            if (cita.veterinario_id !== userId || serviceType !== 'cuidado') {
                return res.status(403).json({
                    success: false,
                    error: 'No tienes permisos para modificar esta cita'
                });
            }

            const result = await pool.query(
                `UPDATE dogcare.appointments 
                 SET status = $1
                 WHERE id = $2 AND veterinario_id = $3
                 RETURNING *`,
                [status, id, userId]
            );

            // ✅ NOTIFICACIÓN para el cuidador
            if (status === 'completada') {
                await notifyCaregiverAppointmentCompleted(userId, petName, cita.user_id);
            }

            return res.json({
                success: true,
                message: 'Estado actualizado exitosamente',
                appointment: result.rows[0]
            });
        }

        // Si es cliente, solo puede cancelar sus propias citas
        if (userRole === 'cliente') {
            if (cita.user_id !== userId) {
                return res.status(403).json({
                    success: false,
                    error: 'No tienes permisos para modificar esta cita'
                });
            }

            // Los clientes solo pueden cancelar
            if (status !== 'cancelada') {
                return res.status(400).json({
                    success: false,
                    error: 'Los clientes solo pueden cancelar citas'
                });
            }

            const result = await pool.query(
                `UPDATE dogcare.appointments 
                 SET status = $1
                 WHERE id = $2 AND user_id = $3
                 RETURNING *`,
                [status, id, userId]
            );

            // ✅ NOTIFICACIÓN según el tipo de servicio
            if (serviceType === 'cuidado') {
                await notifyCaregiverAppointmentCancelled(
                    cita.veterinario_id,
                    petName,
                    cita.appointment_date,
                    userId
                );
            } else {
                await notifyAppointmentCancelled(
                    userId,
                    petName,
                    cita.appointment_date,
                    cita.veterinario_id || null
                );
            }

            return res.json({
                success: true,
                message: 'Cita cancelada exitosamente',
                appointment: result.rows[0]
            });
        }

        // Admin puede actualizar cualquier cita
        if (userRole === 'admin') {
            const result = await pool.query(
                `UPDATE dogcare.appointments 
                 SET status = $1
                 WHERE id = $2
                 RETURNING *`,
                [status, id]
            );

            // ✅ NOTIFICACIONES según el tipo de servicio
            if (status === 'completada') {
                if (serviceType === 'cuidado') {
                    await notifyCaregiverAppointmentCompleted(cita.veterinario_id, petName, cita.user_id);
                } else {
                    await notifyAppointmentCompleted(cita.user_id, petName, cita.veterinario_id);
                }
            }

            if (status === 'cancelada') {
                if (serviceType === 'cuidado') {
                    await notifyCaregiverAppointmentCancelled(
                        cita.veterinario_id,
                        petName,
                        cita.appointment_date,
                        cita.user_id
                    );
                } else {
                    await notifyAppointmentCancelled(
                        cita.user_id,
                        petName,
                        cita.appointment_date,
                        cita.veterinario_id
                    );
                }
            }

            return res.json({
                success: true,
                message: 'Estado actualizado exitosamente',
                appointment: result.rows[0]
            });
        }

        return res.status(403).json({
            success: false,
            error: 'No tienes permisos para realizar esta acción'
        });
    } catch (error) {
        console.error('❌ Error actualizando estado:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Reprogramar cita (actualizar cita completa)
export const updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const {
            pet_id,
            service_type,
            appointment_date,
            notes,
            veterinario_id
        } = req.body;

        console.log(`🔄 Actualizando cita ${id} para usuario ${userId}`);
        console.log('📝 Datos de actualización:', req.body);

        // Verificar que la cita pertenezca al usuario
        const checkResult = await pool.query(
            `SELECT a.*, p.name as pet_name 
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             WHERE a.id = $1 AND a.user_id = $2`,
            [id, userId]
        );

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Cita no encontrada o no tienes permisos'
            });
        }

        // Verificar que la cita no esté cancelada o completada
        const citaActual = checkResult.rows[0];
        if (citaActual.status === 'cancelada') {
            return res.status(400).json({
                success: false,
                error: 'No se puede reprogramar una cita cancelada'
            });
        }
        if (citaActual.status === 'completada') {
            return res.status(400).json({
                success: false,
                error: 'No se puede reprogramar una cita ya completada'
            });
        }

        const result = await pool.query(
            `UPDATE dogcare.appointments 
             SET pet_id = $1, 
                 service_type = $2, 
                 appointment_date = $3, 
                 notes = $4, 
                 veterinario_id = $5,
                 status = 'pendiente'
             WHERE id = $6 AND user_id = $7
             RETURNING *`,
            [
                pet_id,
                service_type,
                appointment_date,
                notes || null,
                veterinario_id,
                id,
                userId
            ]
        );

        console.log(`✅ Cita ${id} actualizada exitosamente`);

        res.json({
            success: true,
            message: 'Cita reprogramada exitosamente',
            appointment: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error actualizando cita:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Cancelar cita (versión simplificada)
export const cancelAppointmentController = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        console.log(`🗑️ Cancelando cita ${id} para usuario ${userId}`);

        // Verificar existencia
        const checkResult = await pool.query(
            `SELECT a.*, p.name as pet_name, a.service_type
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             WHERE a.id = $1`,
            [id]
        );

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Cita no encontrada'
            });
        }

        const cita = checkResult.rows[0];
        const petName = cita.pet_name || 'tu mascota';
        const serviceType = cita.service_type;

        // Verificar permisos
        if (userRole !== 'admin' && cita.user_id !== userId && cita.veterinario_id !== userId) {
            return res.status(403).json({
                success: false,
                error: 'No tienes permisos para cancelar esta cita'
            });
        }

        // Verificar que no esté ya cancelada o completada
        if (cita.status === 'cancelada') {
            return res.status(400).json({
                success: false,
                error: 'La cita ya está cancelada'
            });
        }
        if (cita.status === 'completada') {
            return res.status(400).json({
                success: false,
                error: 'No se puede cancelar una cita completada'
            });
        }

        const result = await pool.query(
            `UPDATE dogcare.appointments 
             SET status = 'cancelada'
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        // ✅ NOTIFICACIÓN según el tipo de servicio
        if (serviceType === 'cuidado') {
            await notifyCaregiverAppointmentCancelled(
                cita.veterinario_id,
                petName,
                cita.appointment_date,
                cita.user_id
            );
        } else {
            await notifyAppointmentCancelled(
                cita.user_id,
                petName,
                cita.appointment_date,
                cita.veterinario_id || null
            );
        }

        res.json({
            success: true,
            message: 'Cita cancelada exitosamente',
            appointment: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error cancelando cita:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// ========== NUEVA FUNCIÓN: ELIMINAR CITA PERMANENTEMENTE ==========
export const cancelAppointmentPermanently = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        console.log(`🗑️ Eliminando cita ${id} permanentemente`);

        // Verificar que la cita existe
        const checkResult = await pool.query(
            `SELECT a.*, p.name as pet_name 
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             WHERE a.id = $1`,
            [id]
        );

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Cita no encontrada'
            });
        }

        const cita = checkResult.rows[0];

        // Solo permitir eliminar si está cancelada
        if (cita.status !== 'cancelada') {
            return res.status(400).json({
                success: false,
                error: 'Solo se pueden eliminar citas que están canceladas'
            });
        }

        // Verificar permisos: solo el dueño o admin
        if (userRole !== 'admin' && cita.user_id !== userId) {
            return res.status(403).json({
                success: false,
                error: 'No tienes permisos para eliminar esta cita'
            });
        }

        // Eliminar permanentemente de la base de datos
        await pool.query(
            `DELETE FROM dogcare.appointments WHERE id = $1`,
            [id]
        );

        console.log(`✅ Cita ${id} eliminada permanentemente`);

        res.json({
            success: true,
            message: 'Cita eliminada permanentemente'
        });
    } catch (error) {
        console.error('❌ Error eliminando cita:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};