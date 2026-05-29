// backend/src/routes/orderRoutes.js
import express from 'express';
import { verifyToken, authorizeRoles } from '../controllers/authController.js';
import {
    createOrder,
    getOrders,
    getOrder,
    updateOrderStatus
} from '../controllers/orderController.js';

const router = express.Router();

// Todas las rutas de pedidos requieren autenticación
router.use(verifyToken);

// Crear un nuevo pedido
router.post('/', createOrder);

// Obtener todos los pedidos del usuario (o todos si es admin)
router.get('/', getOrders);

// Obtener un pedido específico
router.get('/:id', getOrder);

// ✅ Actualizar estado del pedido (Admin puede actualizar, cliente solo puede cancelar)
router.put('/:id/status', updateOrderStatus);

// ✅ NUEVO: Cancelar pedido (cliente)
router.put('/:id/cancel', async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;
        const { motivo } = req.body;

        const pool = (await import('../config/db.js')).default;

        const orderResult = await pool.query(
            `SELECT o.*, u.name as cliente_nombre 
             FROM dogcare.orders o
             JOIN dogcare.users u ON o.user_id = u.id
             WHERE o.id = $1`,
            [id]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Pedido no encontrado' });
        }

        const order = orderResult.rows[0];

        if (userRole !== 'admin' && order.user_id !== userId) {
            return res.status(403).json({ success: false, error: 'No tienes permisos para cancelar este pedido' });
        }

        const estadoActual = order.estado_pedido || 'pendiente';

        if (estadoActual === 'enviado' || estadoActual === 'entregado') {
            return res.status(400).json({
                success: false,
                error: 'No se puede cancelar un pedido que ya fue enviado o entregado'
            });
        }

        const nuevoHistorial = [
            ...(order.historial_estados || []),
            {
                estado: 'cancelado',
                fecha: new Date().toISOString(),
                comentario: motivo || `Pedido cancelado por ${userRole === 'admin' ? 'el administrador' : 'el cliente'}`
            }
        ];

        await pool.query(
            `UPDATE dogcare.orders 
             SET estado_pedido = 'cancelado', 
                 historial_estados = $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [JSON.stringify(nuevoHistorial), id]
        );

        const { sendNotification } = await import('../services/notificationService.js');
        await sendNotification(
            order.user_id,
            `❌ Tu pedido #${order.numero_pedido || id} ha sido cancelado. ${motivo ? `Motivo: ${motivo}` : ''}`,
            'pedido_cancelado',
            id
        );

        res.json({
            success: true,
            message: 'Pedido cancelado exitosamente'
        });
    } catch (error) {
        console.error('❌ Error cancelando pedido:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ NUEVO: Simular avance del pedido (Admin)
router.put('/:id/simular', authorizeRoles('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const { estado, seguimiento, fecha_estimada_entrega } = req.body;

        const pool = (await import('../config/db.js')).default;

        const estadosValidos = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ success: false, error: 'Estado no válido' });
        }

        const orderResult = await pool.query(
            `SELECT o.*, u.name as cliente_nombre, u.email as cliente_email
             FROM dogcare.orders o
             JOIN dogcare.users u ON o.user_id = u.id
             WHERE o.id = $1`,
            [id]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Pedido no encontrado' });
        }

        const order = orderResult.rows[0];
        const estadoAnterior = order.estado_pedido || 'pendiente';

        let mensajeComentario = '';
        switch (estado) {
            case 'procesando':
                mensajeComentario = 'Pedido confirmado y en proceso de preparación';
                break;
            case 'enviado':
                mensajeComentario = `Pedido enviado. ${seguimiento ? `Número de seguimiento: ${seguimiento}` : ''}`;
                break;
            case 'entregado':
                mensajeComentario = 'Pedido entregado al cliente';
                break;
            case 'cancelado':
                mensajeComentario = 'Pedido cancelado por el administrador';
                break;
        }

        const nuevoHistorial = [
            ...(order.historial_estados || []),
            {
                estado: estado,
                fecha: new Date().toISOString(),
                comentario: mensajeComentario
            }
        ];

        await pool.query(
            `UPDATE dogcare.orders 
             SET estado_pedido = $1, 
                 seguimiento = COALESCE($2, seguimiento),
                 fecha_estimada_entrega = COALESCE($3, fecha_estimada_entrega),
                 historial_estados = $4,
                 updated_at = NOW()
             WHERE id = $5`,
            [estado, seguimiento || null, fecha_estimada_entrega || null, JSON.stringify(nuevoHistorial), id]
        );

        const { sendNotification } = await import('../services/notificationService.js');

        let notificacionMensaje = '';
        let tipoNotificacion = '';

        switch (estado) {
            case 'procesando':
                notificacionMensaje = `📦 Tu pedido #${order.numero_pedido || id} está siendo procesado.`;
                tipoNotificacion = 'pedido_procesando';
                break;
            case 'enviado':
                notificacionMensaje = `🚚 ¡Buenas noticias! Tu pedido #${order.numero_pedido || id} ha sido enviado. ${seguimiento ? `Número de seguimiento: ${seguimiento}` : ''}`;
                tipoNotificacion = 'pedido_enviado';
                break;
            case 'entregado':
                notificacionMensaje = `✅ Tu pedido #${order.numero_pedido || id} ha sido entregado. ¡Disfruta tus productos!`;
                tipoNotificacion = 'pedido_entregado';
                break;
        }

        if (notificacionMensaje) {
            await sendNotification(order.user_id, notificacionMensaje, tipoNotificacion, id);
        }

        res.json({
            success: true,
            message: `Pedido actualizado a "${estado}"`,
            nuevoEstado: estado,
            historial: nuevoHistorial
        });
    } catch (error) {
        console.error('❌ Error simulando pedido:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ NUEVO: Simular avance automático de TODOS los pedidos según días transcurridos
router.post('/simular-avance-automatico', authorizeRoles('admin'), async (req, res) => {
    try {
        const pool = (await import('../config/db.js')).default;
        const { sendNotification } = await import('../services/notificationService.js');

        const pedidosResult = await pool.query(`
            SELECT o.*, u.name as cliente_nombre, u.email as cliente_email
            FROM dogcare.orders o
            JOIN dogcare.users u ON o.user_id = u.id
            WHERE o.estado_pedido NOT IN ('entregado', 'cancelado')
            ORDER BY o.created_at ASC
        `);

        const hoy = new Date();
        const pedidosActualizados = [];

        for (const pedido of pedidosResult.rows) {
            const fechaCreacion = new Date(pedido.created_at);
            const diasTranscurridos = Math.floor((hoy - fechaCreacion) / (1000 * 60 * 60 * 24));
            const estadoActual = pedido.estado_pedido || 'pendiente';
            let nuevoEstado = null;
            let mensajeComentario = '';
            let seguimiento = pedido.seguimiento;
            let fechaEstimada = pedido.fecha_estimada_entrega;

            // Lógica de avance según días:
            // Día 0-1: pendiente
            // Día 2-3: procesando
            // Día 4-5: enviado
            // Día 6+: entregado

            if (diasTranscurridos >= 6 && estadoActual !== 'entregado') {
                nuevoEstado = 'entregado';
                mensajeComentario = 'Pedido entregado automáticamente después de 6 días';
            } else if (diasTranscurridos >= 4 && (estadoActual === 'pendiente' || estadoActual === 'procesando')) {
                nuevoEstado = 'enviado';
                mensajeComentario = `Pedido enviado automáticamente después de ${diasTranscurridos} días`;
                if (!seguimiento) {
                    seguimiento = `DOG-${pedido.id}-${Date.now().toString().slice(-6)}`;
                    fechaEstimada = new Date();
                    fechaEstimada.setDate(fechaEstimada.getDate() + 2);
                }
            } else if (diasTranscurridos >= 2 && estadoActual === 'pendiente') {
                nuevoEstado = 'procesando';
                mensajeComentario = `Pedido en proceso automáticamente después de ${diasTranscurridos} días`;
            }

            if (nuevoEstado) {
                const nuevoHistorial = [
                    ...(pedido.historial_estados || []),
                    {
                        estado: nuevoEstado,
                        fecha: new Date().toISOString(),
                        comentario: mensajeComentario,
                        automatico: true
                    }
                ];

                await pool.query(
                    `UPDATE dogcare.orders 
                     SET estado_pedido = $1, 
                         seguimiento = COALESCE($2, seguimiento),
                         fecha_estimada_entrega = COALESCE($3, fecha_estimada_entrega),
                         historial_estados = $4,
                         fecha_ultimo_cambio_estado = NOW(),
                         updated_at = NOW()
                     WHERE id = $5`,
                    [nuevoEstado, seguimiento, fechaEstimada, JSON.stringify(nuevoHistorial), pedido.id]
                );

                let notificacionMensaje = '';
                let tipoNotificacion = '';

                switch (nuevoEstado) {
                    case 'procesando':
                        notificacionMensaje = `📦 Tu pedido #${pedido.numero_pedido || pedido.id} está siendo procesado.`;
                        tipoNotificacion = 'pedido_procesando';
                        break;
                    case 'enviado':
                        notificacionMensaje = `🚚 ¡Buenas noticias! Tu pedido #${pedido.numero_pedido || pedido.id} ha sido enviado. Número de seguimiento: ${seguimiento}`;
                        tipoNotificacion = 'pedido_enviado';
                        break;
                    case 'entregado':
                        notificacionMensaje = `✅ Tu pedido #${pedido.numero_pedido || pedido.id} ha sido entregado. ¡Disfruta tus productos!`;
                        tipoNotificacion = 'pedido_entregado';
                        break;
                }

                if (notificacionMensaje) {
                    await sendNotification(pedido.user_id, notificacionMensaje, tipoNotificacion, pedido.id);
                }

                pedidosActualizados.push({
                    id: pedido.id,
                    numero: pedido.numero_pedido,
                    estadoAnterior: estadoActual,
                    nuevoEstado: nuevoEstado,
                    diasTranscurridos: diasTranscurridos
                });
            }
        }

        res.json({
            success: true,
            message: `Se actualizaron ${pedidosActualizados.length} pedidos automáticamente`,
            pedidosActualizados: pedidosActualizados
        });

    } catch (error) {
        console.error('❌ Error en simulación automática:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ NUEVO: Obtener estado simulado de un pedido según días transcurridos
router.get('/:id/estado-simulado', async (req, res) => {
    try {
        const { id } = req.params;
        const pool = (await import('../config/db.js')).default;

        const result = await pool.query(
            `SELECT o.*, u.name as cliente_nombre
             FROM dogcare.orders o
             JOIN dogcare.users u ON o.user_id = u.id
             WHERE o.id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Pedido no encontrado' });
        }

        const pedido = result.rows[0];
        const fechaCreacion = new Date(pedido.created_at);
        const hoy = new Date();
        const diasTranscurridos = Math.floor((hoy - fechaCreacion) / (1000 * 60 * 60 * 24));

        let estadoSimulado = pedido.estado_pedido || 'pendiente';
        let mensajeSimulacion = '';

        if (pedido.estado_pedido !== 'cancelado' && pedido.estado_pedido !== 'entregado') {
            if (diasTranscurridos >= 6) {
                estadoSimulado = 'entregado';
                mensajeSimulacion = `Pedido entregado después de ${diasTranscurridos} días`;
            } else if (diasTranscurridos >= 4) {
                estadoSimulado = 'enviado';
                mensajeSimulacion = `Pedido enviado después de ${diasTranscurridos} días`;
            } else if (diasTranscurridos >= 2) {
                estadoSimulado = 'procesando';
                mensajeSimulacion = `Pedido en proceso después de ${diasTranscurridos} días`;
            } else {
                const diasFaltantes = 2 - diasTranscurridos;
                mensajeSimulacion = `Pedido pendiente, esperando ${diasFaltantes} día(s) para procesar`;
            }
        }

        res.json({
            success: true,
            pedido: {
                id: pedido.id,
                numero_pedido: pedido.numero_pedido,
                estado_actual: pedido.estado_pedido,
                estado_simulado: estadoSimulado,
                dias_transcurridos: diasTranscurridos,
                fecha_creacion: pedido.created_at,
                mensaje_simulacion: mensajeSimulacion,
                fecha_estimada_entrega: pedido.fecha_estimada_entrega,
                seguimiento: pedido.seguimiento,
                historial_estados: pedido.historial_estados || []
            }
        });

    } catch (error) {
        console.error('❌ Error obteniendo estado simulado:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;