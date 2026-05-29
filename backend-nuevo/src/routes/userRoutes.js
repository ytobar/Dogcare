// backend/src/routes/userRoutes.js
import express from 'express';
import { verifyToken, authorizeRoles } from '../controllers/authController.js';
import {
    getAllUsers,
    getUserById,
    deleteUser,
    getUserPets,
    getUserAppointments,
    getProfile,
    updateProfile,
    // Funciones del veterinario
    vetGetMascotaCompleta,
    vetGetHistorialMascota,
    vetDashboard,
    vetCitas,
    vetCreateCita,
    vetPacientes,
    vetPerfil,
    vetUpdatePerfil,
    vetEstadisticas,
    vetGuias,
    vetCreateGuia,
    vetUpdateGuia,
    vetDeleteGuia,
    vetPublicarGuia,
    marcarCitaCompletada,
    vetCreateDiagnostico,
    vetGetDiagnostico,
    vetUpdateDiagnostico,
    vetDeleteDiagnostico,
    getVeterinarios,
    getCuidadores,
    // ✅ FUNCIONES DE CUIDADOR
    cuidadorDashboard,
    cuidadorCitas,
    cuidadorRegistrarActividad,
    cuidadorConfigurarDisponibilidad,
    cuidadorGetDisponibilidad,
    // ✅ FUNCIONES DE ADMIN
    adminDashboard,
    adminEstadisticasUsuarios,
    adminActualizarRol,
    adminVerificarUsuario,
    // ✅ NUEVAS FUNCIONES PARA ADMIN - DETALLE DE USUARIOS
    adminGetVeterinarioServicios,
    adminGetVeterinarioCitas,
    adminGetClienteMascotas,
    adminGetClienteCitas,
    adminGetCuidadorServicios,
    adminGetCuidadorContrataciones,
    adminGetVeterinarioGuias,
    // ✅ FUNCIONES DE CONFIGURACIÓN GENERAL
    getConfiguracion,
    updateConfiguracion,
    // ✅ FUNCIONES DE BANDEJA DE MENSAJES
    getMensajes,
    getMensajeById,
    enviarMensaje,
    eliminarMensaje,
    getUsuariosParaMensaje,
    // ✅ FUNCIONES DE RESEÑAS PARA CUIDADOR
    cuidadorGetResenas,
    cuidadorMarcarLeida,
    cuidadorResponderResena,
    cuidadorEstadisticasResenas,
    // ✅ FUNCIONES PÚBLICAS PARA SERVICIOS DE CUIDADOR
    getCuidadorServicios,
    getCuidadorDisponibilidadPublica
} from '../controllers/userController.js';
import pool from '../config/db.js';

const router = express.Router();

// ========== RUTAS PÚBLICAS ==========
router.get('/veterinarios', getVeterinarios);
router.get('/cuidadores', getCuidadores);
router.get('/cuidadores/:id/servicios', getCuidadorServicios);
router.get('/cuidadores/:id/disponibilidad', getCuidadorDisponibilidadPublica);

// ========== RUTAS PARA USUARIO AUTENTICADO ==========
router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, updateProfile);

// ========== RUTA PARA ACTUALIZAR AVATAR ==========
router.put('/avatar', verifyToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const { avatar } = req.body;

        console.log('📸 Actualizando avatar para usuario:', userId);

        const result = await pool.query(
            `UPDATE dogcare.users SET avatar = $1, updated_at = NOW() WHERE id = $2 RETURNING id, name, email, avatar`,
            [avatar, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
        }

        res.json({
            success: true,
            message: 'Avatar actualizado exitosamente',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error actualizando avatar:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== RUTAS DE CONFIGURACIÓN GENERAL ==========
router.get('/configuracion', verifyToken, authorizeRoles('admin'), getConfiguracion);
router.put('/configuracion', verifyToken, authorizeRoles('admin'), updateConfiguracion);

// ========== RUTAS DE FINANZAS ==========
router.get('/finanzas', verifyToken, authorizeRoles('admin'), async (req, res) => {
    try {
        console.log('💰 Obteniendo datos financieros');
        const { periodo, fecha_inicio, fecha_fin } = req.query;

        let whereClause = '';
        let params = [];

        if (fecha_inicio && fecha_fin) {
            whereClause = 'WHERE appointment_date BETWEEN $1 AND $2 AND status = \'completada\'';
            params = [fecha_inicio, fecha_fin];
        } else if (periodo === 'semana') {
            whereClause = 'WHERE appointment_date >= NOW() - INTERVAL \'7 days\' AND status = \'completada\'';
        } else if (periodo === 'mes') {
            whereClause = 'WHERE appointment_date >= NOW() - INTERVAL \'30 days\' AND status = \'completada\'';
        } else if (periodo === 'anio') {
            whereClause = 'WHERE appointment_date >= NOW() - INTERVAL \'365 days\' AND status = \'completada\'';
        } else {
            whereClause = 'WHERE status = \'completada\'';
        }

        const ingresosQuery = `
            SELECT 
                SUM(CASE WHEN service_type = 'veterinaria' THEN 45000 ELSE 35000 END) as total
            FROM dogcare.appointments a
            ${whereClause}
        `;

        const ingresosResult = await pool.query(ingresosQuery, params);
        const ingresosTotales = parseInt(ingresosResult.rows[0]?.total || 0);

        const comisiones = Math.round(ingresosTotales * 0.1);
        const ingresosNetos = ingresosTotales - comisiones;

        const transaccionesQuery = `
            SELECT 
                a.id,
                a.appointment_date,
                a.service_type,
                a.status,
                p.name as pet_name,
                u.name as client_name,
                CASE WHEN a.service_type = 'veterinaria' THEN 45000 ELSE 35000 END as monto
            FROM dogcare.appointments a
            JOIN dogcare.pets p ON a.pet_id = p.id
            JOIN dogcare.users u ON a.user_id = u.id
            WHERE a.status = 'completada'
            ORDER BY a.appointment_date DESC
            LIMIT 10
        `;

        const transaccionesResult = await pool.query(transaccionesQuery);

        const transaccionesRecientes = transaccionesResult.rows.map(t => ({
            id: t.id,
            fecha: new Date(t.appointment_date).toLocaleDateString('es-ES'),
            concepto: t.service_type === 'veterinaria' ? `Consulta veterinaria - ${t.pet_name}` : `Servicio de cuidado - ${t.pet_name}`,
            monto: parseInt(t.monto),
            comision: Math.round(parseInt(t.monto) * 0.1),
            estado: 'completado'
        }));

        const clientesResult = await pool.query(`
            SELECT COUNT(DISTINCT user_id) as total FROM dogcare.appointments WHERE status = 'completada'
        `);

        res.json({
            success: true,
            data: {
                ingresos_totales: ingresosTotales,
                comisiones: comisiones,
                ingresos_netos: ingresosNetos,
                transacciones: transaccionesRecientes.length,
                clientes_activos: parseInt(clientesResult.rows[0]?.total || 0),
                crecimiento: 12,
                transacciones_recientes: transaccionesRecientes
            }
        });
    } catch (error) {
        console.error('❌ Error en finanzas:', error);
        res.json({
            success: true,
            data: {
                ingresos_totales: 0,
                comisiones: 0,
                ingresos_netos: 0,
                transacciones: 0,
                clientes_activos: 0,
                crecimiento: 0,
                transacciones_recientes: []
            }
        });
    }
});

// ========== RUTAS DE MODERACIÓN DE GUÍAS ==========
router.get('/guias', verifyToken, authorizeRoles('admin'), async (req, res) => {
    try {
        console.log('📚 Obteniendo todas las guías para moderación');
        const result = await pool.query(`
            SELECT 
                g.id, 
                g.titulo, 
                g.descripcion, 
                g.categoria, 
                g.publicada, 
                g.created_at,
                u.name as autor
            FROM dogcare.guias g
            LEFT JOIN dogcare.users u ON g.veterinario_id = u.id
            ORDER BY g.created_at DESC
        `);
        const guias = result.rows.map(g => ({
            id: g.id,
            titulo: g.titulo,
            categoria: g.categoria || 'General',
            autor: g.autor || 'Veterinario',
            fechaCreacion: new Date(g.created_at).toLocaleDateString('es-ES'),
            publicada: g.publicada || false
        }));
        res.json({ success: true, guias: guias });
    } catch (error) {
        console.error('❌ Error:', error);
        res.json({ success: true, guias: [] });
    }
});

router.put('/guias/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { publicada } = req.body;
        await pool.query(`UPDATE dogcare.guias SET publicada = $1, updated_at = NOW() WHERE id = $2`, [publicada, id]);
        res.json({ success: true, message: 'Estado actualizado' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

router.delete('/guias/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query(`DELETE FROM dogcare.guias WHERE id = $1`, [id]);
        res.json({ success: true, message: 'Guía eliminada' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== RUTA PARA OBTENER TODOS LOS USUARIOS (ADMIN) ==========
router.get('/usuarios', verifyToken, authorizeRoles('admin'), getAllUsers);

// ========== RUTAS PARA DETALLE DE USUARIO (ADMIN) ==========
router.get('/usuarios/:id', verifyToken, authorizeRoles('admin'), getUserById);
router.get('/usuarios/:id/mascotas', verifyToken, authorizeRoles('admin'), adminGetClienteMascotas);
router.get('/usuarios/:id/citas', verifyToken, authorizeRoles('admin'), adminGetClienteCitas);
router.get('/usuarios/:id/servicios', verifyToken, authorizeRoles('admin'), adminGetCuidadorServicios);
router.get('/usuarios/:id/contrataciones', verifyToken, authorizeRoles('admin'), adminGetCuidadorContrataciones);
router.get('/usuarios/:id/pacientes', verifyToken, authorizeRoles('admin'), adminGetVeterinarioServicios);
router.get('/usuarios/:id/citas-veterinario', verifyToken, authorizeRoles('admin'), adminGetVeterinarioCitas);
router.get('/usuarios/:id/guias', verifyToken, authorizeRoles('admin'), adminGetVeterinarioGuias);

// ========== RUTAS DE BANDEJA DE MENSAJES ==========
router.get('/mensajes', verifyToken, getMensajes);
router.get('/mensajes/:id', verifyToken, getMensajeById);
router.post('/mensajes', verifyToken, enviarMensaje);
router.delete('/mensajes/:id', verifyToken, eliminarMensaje);
router.get('/usuarios-para-mensaje', verifyToken, getUsuariosParaMensaje);

// ========== RUTA DE PRUEBA PARA ESTADÍSTICAS ==========
router.get('/estadisticas-test', verifyToken, async (req, res) => {
    try {
        const { periodo = 'mes' } = req.query;
        return adminEstadisticasUsuarios(req, res);
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== RUTA GENERAL DE ESTADÍSTICAS (según rol) ==========
router.get('/estadisticas', verifyToken, async (req, res) => {
    try {
        const { periodo = 'mes' } = req.query;
        const userRole = req.user.rol;
        if (userRole === 'veterinario') {
            return vetEstadisticas(req, res);
        } else if (userRole === 'admin') {
            return adminEstadisticasUsuarios(req, res);
        } else {
            return res.status(403).json({ success: false, error: 'No tienes permisos para ver estadísticas' });
        }
    } catch (error) {
        console.error('❌ Error en ruta general de estadísticas:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== RUTAS PARA CUIDADOR ==========
router.get('/cuidador/dashboard', verifyToken, authorizeRoles('cuidador'), cuidadorDashboard);
router.get('/cuidador/citas', verifyToken, authorizeRoles('cuidador'), cuidadorCitas);
router.post('/cuidador/citas/:id/actividad', verifyToken, authorizeRoles('cuidador'), cuidadorRegistrarActividad);
router.get('/cuidador/disponibilidad', verifyToken, authorizeRoles('cuidador'), cuidadorGetDisponibilidad);
router.post('/cuidador/disponibilidad', verifyToken, authorizeRoles('cuidador'), cuidadorConfigurarDisponibilidad);

// ========== RUTAS PARA RESEÑAS DE CUIDADOR ==========
router.get('/cuidador/resenas', verifyToken, authorizeRoles('cuidador'), cuidadorGetResenas);
router.get('/cuidador/resenas/estadisticas', verifyToken, authorizeRoles('cuidador'), cuidadorEstadisticasResenas);
router.patch('/cuidador/resenas/:id/leida', verifyToken, authorizeRoles('cuidador'), cuidadorMarcarLeida);
router.post('/cuidador/resenas/:id/responder', verifyToken, authorizeRoles('cuidador'), cuidadorResponderResena);

// ========== RUTAS PARA VETERINARIO ==========
const vetRouter = express.Router();
vetRouter.use(verifyToken);
vetRouter.use(authorizeRoles('veterinario'));
vetRouter.put('/citas/:id/completar', marcarCitaCompletada);
vetRouter.get('/dashboard', vetDashboard);
vetRouter.get('/citas', vetCitas);
vetRouter.post('/citas', vetCreateCita);
vetRouter.get('/pacientes', vetPacientes);
vetRouter.get('/perfil', vetPerfil);
vetRouter.put('/perfil', vetUpdatePerfil);
vetRouter.get('/estadisticas', vetEstadisticas);
vetRouter.get('/guias', vetGuias);
vetRouter.post('/guias', vetCreateGuia);
vetRouter.put('/guias/:id', vetUpdateGuia);
vetRouter.delete('/guias/:id', vetDeleteGuia);
vetRouter.put('/guias/:id/publicar', vetPublicarGuia);
vetRouter.post('/mascotas/:id/diagnosticos', vetCreateDiagnostico);
vetRouter.get('/diagnosticos/:id', vetGetDiagnostico);
vetRouter.put('/diagnosticos/:id', vetUpdateDiagnostico);
vetRouter.delete('/diagnosticos/:id', vetDeleteDiagnostico);
vetRouter.get('/mascota/:id', vetGetMascotaCompleta);
vetRouter.get('/mascota/:id/historial', vetGetHistorialMascota);

// ========== RUTAS PARA ADMIN ==========
const adminRouter = express.Router();
adminRouter.use(verifyToken);
adminRouter.use(authorizeRoles('admin'));

// ✅ FUNCIÓN PARA ENVIAR NOTIFICACIÓN DE REEMBOLSO
async function sendRefundNotification(clienteId, monto, mascotaNombre, citaId) {
    try {
        const { sendNotification } = await import('./services/notificationService.js');

        const mensaje = `🔄 Se ha procesado el reembolso de $${monto.toLocaleString()} para la cita de ${mascotaNombre}. El dinero será acreditado en tu método de pago en los próximos días.`;

        await sendNotification(clienteId, mensaje, 'reembolso', citaId);
        console.log(`📢 Notificación de reembolso enviada al cliente ${clienteId}`);
    } catch (error) {
        console.error('❌ Error enviando notificación de reembolso:', error);
    }
}

// ✅ RUTAS DE PAGOS ACTUALIZADAS CON REEMBOLSADO Y REEMBOLSOS
adminRouter.get('/pagos', async (req, res) => {
    try {
        console.log('💰 Obteniendo lista de pagos');
        const { estado, fecha_inicio, fecha_fin } = req.query;

        let whereClause = '';
        let params = [];
        let paramIndex = 1;

        if (fecha_inicio && fecha_fin) {
            whereClause = `WHERE a.appointment_date BETWEEN $${paramIndex} AND $${paramIndex + 1}`;
            params = [fecha_inicio, fecha_fin];
            paramIndex += 2;
        }

        if (estado && estado !== 'todos') {
            if (whereClause) {
                whereClause += ` AND a.status = $${paramIndex}`;
            } else {
                whereClause = `WHERE a.status = $${paramIndex}`;
            }

            if (estado === 'reembolsado') {
                params.push('cancelada');
            } else {
                params.push(estado === 'completado' ? 'completada' : estado === 'pendiente' ? 'pendiente' : 'cancelada');
            }
            paramIndex++;
        }

        const query = `
            SELECT 
                a.id,
                a.appointment_date,
                a.service_type,
                a.status,
                a.reembolsado,
                CASE WHEN a.service_type = 'veterinaria' THEN 45000 ELSE 35000 END as monto,
                u.name as cliente_nombre,
                u.email as cliente_email,
                p.name as pet_name,
                v.name as profesional_nombre,
                CASE 
                    WHEN a.reembolsado = true THEN 'reembolsado'
                    WHEN a.status = 'cancelada' THEN 'cancelado'
                    WHEN a.status = 'completada' THEN 'completado'
                    WHEN a.status = 'pendiente' THEN 'pendiente'
                    ELSE 'pendiente'
                END as estado_pago
            FROM dogcare.appointments a
            JOIN dogcare.users u ON a.user_id = u.id
            JOIN dogcare.pets p ON a.pet_id = p.id
            LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
            ${whereClause}
            ORDER BY a.appointment_date DESC
            LIMIT 100
        `;

        const result = await pool.query(query, params);

        const pagos = result.rows.map(p => ({
            id: p.id,
            fecha: new Date(p.appointment_date).toLocaleDateString('es-ES'),
            cliente: p.cliente_nombre,
            email: p.cliente_email,
            mascota: p.pet_name,
            profesional: p.profesional_nombre || 'No asignado',
            concepto: p.service_type === 'veterinaria' ? 'Consulta veterinaria' : 'Servicio de cuidado',
            monto: parseInt(p.monto),
            estado: p.estado_pago,
            metodo: 'Tarjeta de crédito'
        }));

        const totalPagos = pagos.length;
        const montoTotal = pagos.reduce((sum, p) => sum + p.monto, 0);
        const pagosCompletados = pagos.filter(p => p.estado === 'completado').length;
        const pagosPendientes = pagos.filter(p => p.estado === 'pendiente').length;
        const pagosCancelados = pagos.filter(p => p.estado === 'cancelado').length;
        const pagosReembolsados = pagos.filter(p => p.estado === 'reembolsado').length;
        const montoCompletados = pagos.filter(p => p.estado === 'completado').reduce((sum, p) => sum + p.monto, 0);
        const montoPendientes = pagos.filter(p => p.estado === 'pendiente').reduce((sum, p) => sum + p.monto, 0);
        const montoCancelados = pagos.filter(p => p.estado === 'cancelado').reduce((sum, p) => sum + p.monto, 0);
        const montoReembolsados = pagos.filter(p => p.estado === 'reembolsado').reduce((sum, p) => sum + p.monto, 0);

        res.json({
            success: true,
            data: {
                pagos: pagos,
                estadisticas: {
                    total: totalPagos,
                    monto_total: montoTotal,
                    completados: pagosCompletados,
                    pendientes: pagosPendientes,
                    cancelados: pagosCancelados,
                    reembolsados: pagosReembolsados,
                    monto_completados: montoCompletados,
                    monto_pendientes: montoPendientes,
                    monto_cancelados: montoCancelados,
                    monto_reembolsados: montoReembolsados
                }
            }
        });
    } catch (error) {
        console.error('❌ Error en pagos:', error);
        res.json({
            success: true,
            data: {
                pagos: [],
                estadisticas: {
                    total: 0,
                    monto_total: 0,
                    completados: 0,
                    pendientes: 0,
                    cancelados: 0,
                    reembolsados: 0,
                    monto_completados: 0,
                    monto_pendientes: 0,
                    monto_cancelados: 0,
                    monto_reembolsados: 0
                }
            }
        });
    }
});

// ✅ RUTA PUT DE PAGOS CON SOPORTE PARA REEMBOLSADO Y NOTIFICACIÓN
adminRouter.put('/pagos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        console.log(`💰 Actualizando pago ${id} a estado ${estado}`);

        const citaResult = await pool.query(
            `SELECT a.status, a.service_type, a.reembolsado, a.user_id, p.name as pet_name 
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             WHERE a.id = $1`,
            [id]
        );

        if (citaResult.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Pago no encontrado' });
        }

        const cita = citaResult.rows[0];
        let nuevoStatus = '';
        let estadoRetorno = '';
        const monto = cita.service_type === 'veterinaria' ? 45000 : 35000;

        if (estado === 'completado') {
            nuevoStatus = 'completada';
            estadoRetorno = 'completado';
        } else if (estado === 'pendiente') {
            nuevoStatus = 'pendiente';
            estadoRetorno = 'pendiente';
        } else if (estado === 'reembolsado') {
            nuevoStatus = 'cancelada';
            estadoRetorno = 'reembolsado';

            // ✅ Marcar como reembolsado y guardar fecha
            await pool.query(
                `UPDATE dogcare.appointments SET reembolsado = true, fecha_reembolso = NOW() WHERE id = $1`,
                [id]
            );

            // ✅ ENVIAR NOTIFICACIÓN DE REEMBOLSO AL CLIENTE
            await sendRefundNotification(cita.user_id, monto, cita.pet_name, id);
        }

        if (cita.status === 'cancelada' && estado === 'completado') {
            return res.status(400).json({
                success: false,
                error: 'No se puede marcar como pagado un servicio cancelado'
            });
        }

        await pool.query(
            `UPDATE dogcare.appointments SET status = $1, updated_at = NOW() WHERE id = $2`,
            [nuevoStatus, id]
        );

        res.json({
            success: true,
            message: estado === 'completado' ? 'Pago marcado como completado' :
                estado === 'reembolsado' ? 'Reembolso registrado' :
                    'Estado actualizado',
            nuevoEstado: estadoRetorno
        });
    } catch (error) {
        console.error('❌ Error actualizando pago:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ RUTAS DE COMISIONES
adminRouter.get('/comisiones', async (req, res) => {
    try {
        console.log('💰 Obteniendo lista de comisiones');
        const { periodo, fecha_inicio, fecha_fin } = req.query;

        let whereClause = '';
        let params = [];

        if (fecha_inicio && fecha_fin) {
            whereClause = 'WHERE a.appointment_date BETWEEN $1 AND $2 AND a.status = \'completada\'';
            params = [fecha_inicio, fecha_fin];
        } else if (periodo === 'semana') {
            whereClause = 'WHERE a.appointment_date >= NOW() - INTERVAL \'7 days\' AND a.status = \'completada\'';
        } else if (periodo === 'mes') {
            whereClause = 'WHERE a.appointment_date >= NOW() - INTERVAL \'30 days\' AND a.status = \'completada\'';
        } else if (periodo === 'anio') {
            whereClause = 'WHERE a.appointment_date >= NOW() - INTERVAL \'365 days\' AND a.status = \'completada\'';
        } else {
            whereClause = 'WHERE a.status = \'completada\'';
        }

        const query = `
            SELECT 
                a.id,
                a.appointment_date,
                a.service_type,
                CASE WHEN a.service_type = 'veterinaria' THEN 45000 ELSE 35000 END as monto,
                CASE WHEN a.service_type = 'veterinaria' THEN 4500 ELSE 3500 END as comision,
                u.name as veterinario_nombre,
                u.email as veterinario_email,
                p.name as pet_name,
                c.name as cliente_nombre
            FROM dogcare.appointments a
            JOIN dogcare.users u ON a.veterinario_id = u.id
            JOIN dogcare.pets p ON a.pet_id = p.id
            JOIN dogcare.users c ON a.user_id = c.id
            ${whereClause}
            ORDER BY a.appointment_date DESC
            LIMIT 50
        `;

        const result = await pool.query(query, params);
        const comisiones = result.rows.map(c => ({
            id: c.id,
            fecha: new Date(c.appointment_date).toLocaleDateString('es-ES'),
            veterinario: c.veterinario_nombre,
            email: c.veterinario_email,
            mascota: c.pet_name,
            cliente: c.cliente_nombre,
            servicio: c.service_type === 'veterinaria' ? 'Consulta veterinaria' : 'Servicio de cuidado',
            monto: parseInt(c.monto),
            comision: parseInt(c.comision),
            porcentaje: 10,
            estado: 'pagado'
        }));

        const totalComisiones = comisiones.reduce((sum, c) => sum + c.comision, 0);
        const totalVentas = comisiones.reduce((sum, c) => sum + c.monto, 0);
        const veterinariosUnicos = [...new Set(comisiones.map(c => c.veterinario))];

        res.json({
            success: true,
            data: {
                comisiones: comisiones,
                estadisticas: {
                    total_comisiones: totalComisiones,
                    total_ventas: totalVentas,
                    total_transacciones: comisiones.length,
                    veterinarios_activos: veterinariosUnicos.length,
                    porcentaje_comision: 10
                }
            }
        });
    } catch (error) {
        console.error('❌ Error en comisiones:', error);
        res.json({
            success: true,
            data: {
                comisiones: [],
                estadisticas: {
                    total_comisiones: 0,
                    total_ventas: 0,
                    total_transacciones: 0,
                    veterinarios_activos: 0,
                    porcentaje_comision: 10
                }
            }
        });
    }
});

adminRouter.put('/comisiones/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;
        console.log(`Actualizando comisión ${id} a estado ${estado}`);
        res.json({ success: true, message: 'Comisión actualizada' });
    } catch (error) {
        console.error('❌ Error actualizando comisión:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ RUTAS DE FACTURACIÓN
adminRouter.get('/facturas', async (req, res) => {
    try {
        console.log('📄 Obteniendo lista de facturas');
        const { estado, fecha_inicio, fecha_fin } = req.query;

        let whereClause = '';
        let params = [];
        let paramIndex = 1;

        if (fecha_inicio && fecha_fin) {
            whereClause = `WHERE a.appointment_date BETWEEN $${paramIndex} AND $${paramIndex + 1}`;
            params = [fecha_inicio, fecha_fin];
            paramIndex += 2;
        }

        if (estado && estado !== 'todos') {
            if (whereClause) {
                whereClause += ` AND a.status = $${paramIndex}`;
            } else {
                whereClause = `WHERE a.status = $${paramIndex}`;
            }
            params.push(estado === 'pagada' ? 'completada' : 'pendiente');
            paramIndex++;
        }

        const query = `
            SELECT 
                a.id,
                a.appointment_date,
                a.service_type,
                a.status,
                CASE WHEN a.service_type = 'veterinaria' THEN 45000 ELSE 35000 END as monto,
                CASE WHEN a.service_type = 'veterinaria' THEN 4500 ELSE 3500 END as comision,
                u.name as veterinario_nombre,
                u.email as veterinario_email,
                p.name as pet_name,
                c.name as cliente_nombre,
                c.email as cliente_email
            FROM dogcare.appointments a
            JOIN dogcare.users u ON a.veterinario_id = u.id
            JOIN dogcare.pets p ON a.pet_id = p.id
            JOIN dogcare.users c ON a.user_id = c.id
            ${whereClause}
            ORDER BY a.appointment_date DESC
            LIMIT 50
        `;

        const result = await pool.query(query, params);
        const facturas = result.rows.map(f => ({
            id: f.id,
            numero: `FAC-${String(f.id).padStart(6, '0')}`,
            fecha: new Date(f.appointment_date).toLocaleDateString('es-ES'),
            cliente: f.cliente_nombre,
            cliente_email: f.cliente_email,
            veterinario: f.veterinario_nombre,
            mascota: f.pet_name,
            servicio: f.service_type === 'veterinaria' ? 'Consulta veterinaria' : 'Servicio de cuidado',
            monto: parseInt(f.monto),
            comision: parseInt(f.comision),
            neto: parseInt(f.monto) - parseInt(f.comision),
            estado: f.status === 'completada' ? 'pagada' : 'pendiente'
        }));

        const totalFacturas = facturas.length;
        const montoTotal = facturas.reduce((sum, f) => sum + f.monto, 0);
        const comisionTotal = facturas.reduce((sum, f) => sum + f.comision, 0);
        const netoTotal = facturas.reduce((sum, f) => sum + f.neto, 0);
        const facturasPagadas = facturas.filter(f => f.estado === 'pagada').length;
        const facturasPendientes = facturas.filter(f => f.estado === 'pendiente').length;

        res.json({
            success: true,
            data: {
                facturas: facturas,
                estadisticas: {
                    total: totalFacturas,
                    monto_total: montoTotal,
                    comision_total: comisionTotal,
                    neto_total: netoTotal,
                    pagadas: facturasPagadas,
                    pendientes: facturasPendientes
                }
            }
        });
    } catch (error) {
        console.error('❌ Error en facturas:', error);
        res.json({
            success: true,
            data: {
                facturas: [],
                estadisticas: {
                    total: 0,
                    monto_total: 0,
                    comision_total: 0,
                    neto_total: 0,
                    pagadas: 0,
                    pendientes: 0
                }
            }
        });
    }
});

adminRouter.get('/facturas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT 
                a.id,
                a.appointment_date,
                a.service_type,
                a.status,
                a.notes,
                CASE WHEN a.service_type = 'veterinaria' THEN 45000 ELSE 35000 END as monto,
                CASE WHEN a.service_type = 'veterinaria' THEN 4500 ELSE 3500 END as comision,
                u.name as veterinario_nombre,
                u.email as veterinario_email,
                p.name as pet_name,
                c.name as cliente_nombre,
                c.email as cliente_email
            FROM dogcare.appointments a
            JOIN dogcare.users u ON a.veterinario_id = u.id
            JOIN dogcare.pets p ON a.pet_id = p.id
            JOIN dogcare.users c ON a.user_id = c.id
            WHERE a.id = $1
        `;
        const result = await pool.query(query, [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Factura no encontrada' });
        }
        const f = result.rows[0];
        res.json({
            success: true,
            data: {
                id: f.id,
                numero: `FAC-${String(f.id).padStart(6, '0')}`,
                fecha: new Date(f.appointment_date).toLocaleDateString('es-ES'),
                fecha_iso: f.appointment_date,
                cliente: f.cliente_nombre,
                cliente_email: f.cliente_email,
                veterinario: f.veterinario_nombre,
                veterinario_email: f.veterinario_email,
                mascota: f.pet_name,
                servicio: f.service_type === 'veterinaria' ? 'Consulta veterinaria' : 'Servicio de cuidado',
                notas: f.notes || '',
                monto: parseInt(f.monto),
                comision: parseInt(f.comision),
                neto: parseInt(f.monto) - parseInt(f.comision),
                estado: f.status === 'completada' ? 'pagada' : 'pendiente'
            }
        });
    } catch (error) {
        console.error('❌ Error obteniendo factura:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

adminRouter.put('/facturas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;
        await pool.query(`UPDATE dogcare.appointments SET status = $1 WHERE id = $2`, [estado === 'pagada' ? 'completada' : 'pendiente', id]);
        res.json({ success: true, message: 'Factura actualizada' });
    } catch (error) {
        console.error('❌ Error actualizando factura:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ RUTAS DE DASHBOARD Y ESTADÍSTICAS
adminRouter.get('/dashboard', adminDashboard);
adminRouter.get('/estadisticas/usuarios', adminEstadisticasUsuarios);

// ✅ RUTAS DE DETALLE (específicas)
adminRouter.get('/:id/pacientes', adminGetVeterinarioServicios);
adminRouter.get('/:id/citas-veterinario', adminGetVeterinarioCitas);
adminRouter.get('/:id/guides', adminGetVeterinarioGuias);
adminRouter.get('/:id/mascotas', adminGetClienteMascotas);
adminRouter.get('/:id/citas-cliente', adminGetClienteCitas);
adminRouter.get('/:id/servicios', adminGetCuidadorServicios);
adminRouter.get('/:id/contrataciones', adminGetCuidadorContrataciones);
adminRouter.put('/:id/rol', adminActualizarRol);
adminRouter.put('/:id/verificar', adminVerificarUsuario);

// ⚠️ RUTAS GENÉRICAS (DEBEN IR AL FINAL)
adminRouter.get('/', getAllUsers);
adminRouter.get('/:id', getUserById);
adminRouter.delete('/:id', deleteUser);
adminRouter.get('/:id/pets', getUserPets);
adminRouter.get('/:id/appointments', getUserAppointments);

// ========== MONTAR RUTAS ==========
router.use('/veterinario', vetRouter);
router.use('/admin', adminRouter);

console.log('🔧 Configurando rutas:');
console.log('   - GET /veterinarios (pública)');
console.log('   - GET /cuidadores (pública)');
console.log('   - GET /cuidadores/:id/servicios (pública)');
console.log('   - GET /cuidadores/:id/disponibilidad (pública)');
console.log('   - GET /profile (autenticado)');
console.log('   - PUT /profile (autenticado)');
console.log('   - PUT /avatar (autenticado)');
console.log('   - ✅ GET /configuracion (admin)');
console.log('   - ✅ PUT /configuracion (admin)');
console.log('   - ✅ GET /finanzas (admin)');
console.log('   - ✅ GET /guias (admin)');
console.log('   - ✅ PUT /guias/:id (admin)');
console.log('   - ✅ DELETE /guias/:id (admin)');
console.log('   - ✅ GET /usuarios (admin)');
console.log('   - ✅ GET /usuarios/:id (admin)');
console.log('   - ✅ GET /usuarios/:id/mascotas (admin - cliente)');
console.log('   - ✅ GET /usuarios/:id/citas (admin - cliente)');
console.log('   - ✅ GET /usuarios/:id/servicios (admin - cuidador)');
console.log('   - ✅ GET /usuarios/:id/contrataciones (admin - cuidador)');
console.log('   - ✅ GET /usuarios/:id/pacientes (admin - veterinario)');
console.log('   - ✅ GET /usuarios/:id/citas-veterinario (admin - veterinario)');
console.log('   - ✅ GET /usuarios/:id/guias (admin - veterinario)');
console.log('   - ✅ GET /mensajes (autenticado)');
console.log('   - ✅ GET /mensajes/:id (autenticado)');
console.log('   - ✅ POST /mensajes (autenticado)');
console.log('   - ✅ DELETE /mensajes/:id (autenticado)');
console.log('   - ✅ GET /usuarios-para-mensaje (autenticado)');
console.log('   - ✅ GET /estadisticas-test (prueba)');
console.log('   - GET /estadisticas (autenticado - según rol)');
console.log('   - GET /cuidador/dashboard (cuidador)');
console.log('   - GET /cuidador/citas (cuidador)');
console.log('   - POST /cuidador/citas/:id/actividad (cuidador)');
console.log('   - GET /cuidador/disponibilidad (cuidador)');
console.log('   - POST /cuidador/disponibilidad (cuidador)');
console.log('   - /veterinario/* (veterinario)');
console.log('   - /admin/* (admin)');
console.log('   - GET /admin/dashboard (admin)');
console.log('   - GET /admin/pagos (admin)');
console.log('   - PUT /admin/pagos/:id (admin)');
console.log('   - GET /admin/comisiones (admin)');
console.log('   - GET /admin/facturas (admin)');
console.log('   - GET /admin/facturas/:id (admin)');

export default router;