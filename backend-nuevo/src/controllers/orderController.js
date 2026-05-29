// src/controllers/orderController.js
import {
    createOrderService,
    getOrdersByUserService,
    getOrderByIdService,
    getAllOrdersService,
    updateOrderStatusService
} from '../services/orderService.js';
import { notifyOrderCreated } from '../services/notificationService.js';
import pool from '../config/db.js';

export const createOrder = async (req, res) => {
    try {
        const { items } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere al menos un producto'
            });
        }

        const order = await createOrderService(items, req.user);

        // ✅ NOTIFICACIÓN: Pedido creado (al cliente)
        await notifyOrderCreated(req.user.id, order.id, order.total);

        // ✅ NOTIFICACIÓN: Al admin
        const adminResult = await pool.query(
            `SELECT id FROM dogcare.users WHERE role = 'admin' LIMIT 1`
        );
        if (adminResult.rows[0]) {
            const { sendNotification } = await import('../services/notificationService.js');
            await sendNotification(
                adminResult.rows[0].id,
                `🛍️ Nuevo pedido #${order.id} por $${order.total.toLocaleString()} de ${req.user.name || req.user.email}`,
                'nuevo_pedido',
                { orderId: order.id, total: order.total, userId: req.user.id }
            );
        }

        res.status(201).json({
            success: true,
            message: 'Pedido creado exitosamente',
            order
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getOrders = async (req, res) => {
    try {
        let orders;

        if (req.user.role === 'admin') {
            orders = await getAllOrdersService(req.user);
        } else {
            orders = await getOrdersByUserService(req.user);
        }

        res.json({
            success: true,
            orders
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await getOrderByIdService(id, req.user);

        res.json({
            success: true,
            order
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            error: error.message
        });
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, seguimiento, fecha_estimada_entrega } = req.body;

        if (!status) {
            return res.status(400).json({
                success: false,
                error: 'El estado es requerido'
            });
        }

        const estadosValidos = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'];
        if (!estadosValidos.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Estado no válido'
            });
        }

        // Obtener información del pedido antes de actualizar
        const orderInfo = await pool.query(
            `SELECT o.*, u.name as user_name, u.email as user_email
             FROM dogcare.orders o
             JOIN dogcare.users u ON o.user_id = u.id
             WHERE o.id = $1`,
            [id]
        );

        if (orderInfo.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Pedido no encontrado'
            });
        }

        const order = orderInfo.rows[0];
        const estadoAnterior = order.estado_pedido || 'pendiente';

        // Si es cliente, solo puede cancelar pedidos pendientes o en procesamiento
        if (req.user.role !== 'admin') {
            if (status !== 'cancelado') {
                return res.status(403).json({
                    success: false,
                    error: 'Los clientes solo pueden cancelar pedidos'
                });
            }
            if (estadoAnterior === 'enviado' || estadoAnterior === 'entregado') {
                return res.status(400).json({
                    success: false,
                    error: 'No se puede cancelar un pedido que ya fue enviado o entregado'
                });
            }
        }

        // Crear comentario según el estado
        let mensajeComentario = '';
        switch (status) {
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
                if (req.user.role === 'admin') {
                    mensajeComentario = 'Pedido cancelado por el administrador';
                } else {
                    mensajeComentario = 'Pedido cancelado por el cliente';
                }
                break;
            default:
                mensajeComentario = `Pedido actualizado a: ${status}`;
        }

        // Agregar al historial
        const nuevoHistorial = [
            ...(order.historial_estados || []),
            {
                estado: status,
                fecha: new Date().toISOString(),
                comentario: mensajeComentario
            }
        ];

        // Actualizar el pedido
        const updatedOrder = await updateOrderStatusService(id, status, req.user, {
            seguimiento,
            fecha_estimada_entrega,
            historial_estados: nuevoHistorial
        });

        // Enviar notificación al cliente
        const { sendNotification } = await import('../services/notificationService.js');

        let statusMessage = '';
        let statusEmoji = '';
        let tipoNotificacion = '';

        switch (status) {
            case 'procesando':
                statusMessage = 'Tu pedido está siendo procesado';
                statusEmoji = '🔄';
                tipoNotificacion = 'pedido_procesando';
                break;
            case 'enviado':
                statusMessage = `Tu pedido ha sido enviado. ${seguimiento ? `Número de seguimiento: ${seguimiento}` : ''}`;
                statusEmoji = '🚚';
                tipoNotificacion = 'pedido_enviado';
                break;
            case 'entregado':
                statusMessage = 'Tu pedido ha sido entregado. ¡Disfruta tus productos!';
                statusEmoji = '✅';
                tipoNotificacion = 'pedido_entregado';
                break;
            case 'cancelado':
                statusMessage = 'Tu pedido ha sido cancelado';
                statusEmoji = '❌';
                tipoNotificacion = 'pedido_cancelado';
                break;
            default:
                statusMessage = `Estado del pedido actualizado a: ${status}`;
                statusEmoji = '📋';
                tipoNotificacion = 'estado_pedido';
        }

        await sendNotification(
            order.user_id,
            `${statusEmoji} ${statusMessage} #${order.numero_pedido || order.id}`,
            tipoNotificacion,
            { orderId: order.id, status, previousStatus: estadoAnterior, seguimiento }
        );

        res.json({
            success: true,
            message: 'Estado del pedido actualizado',
            order: {
                ...updatedOrder,
                historial_estados: nuevoHistorial
            }
        });
    } catch (error) {
        console.error('❌ Error actualizando estado:', error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

// ✅ NUEVO: Cancelar pedido (cliente)
export const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { motivo } = req.body;
        const userId = req.user.id;
        const userRole = req.user.role;

        // Obtener el pedido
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

        // Verificar permisos
        if (userRole !== 'admin' && order.user_id !== userId) {
            return res.status(403).json({ success: false, error: 'No tienes permisos para cancelar este pedido' });
        }

        const estadoActual = order.estado_pedido || 'pendiente';

        // No se puede cancelar si ya fue enviado o entregado
        if (estadoActual === 'enviado' || estadoActual === 'entregado') {
            return res.status(400).json({
                success: false,
                error: 'No se puede cancelar un pedido que ya fue enviado o entregado'
            });
        }

        // Registrar en el historial
        const nuevoHistorial = [
            ...(order.historial_estados || []),
            {
                estado: 'cancelado',
                fecha: new Date().toISOString(),
                comentario: motivo || `Pedido cancelado por ${userRole === 'admin' ? 'el administrador' : 'el cliente'}`
            }
        ];

        // Actualizar estado
        await pool.query(
            `UPDATE dogcare.orders 
             SET estado_pedido = 'cancelado', 
                 historial_estados = $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [JSON.stringify(nuevoHistorial), id]
        );

        // Enviar notificación al cliente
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
};

// ✅ NUEVO: Simular avance del pedido (Admin)
export const simularPedido = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado, seguimiento, fecha_estimada_entrega } = req.body;

        const estadosValidos = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ success: false, error: 'Estado no válido' });
        }

        // Obtener el pedido actual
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

        // Crear registro en el historial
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

        // Actualizar el pedido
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

        // Enviar notificación al cliente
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
};