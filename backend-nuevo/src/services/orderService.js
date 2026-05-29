// src/services/orderService.js
import {
    createOrder,
    createOrderItem,
    getOrdersByUser,
    getOrderById,
    getAllOrders,
    updateOrderStatus
} from '../models/orderModel.js';
import { getProductById, updateStock, restoreStock } from '../models/productModel.js';

export const createOrderService = async (items, user) => {
    if (!user || !user.id) {
        throw new Error('Usuario no autenticado');
    }

    if (!items || items.length === 0) {
        throw new Error('El pedido debe tener al menos un producto');
    }

    // Calcular total y verificar stock
    let total = 0;
    const productDetails = [];

    for (const item of items) {
        const product = await getProductById(item.product_id);

        if (!product) {
            throw new Error(`Producto con ID ${item.product_id} no encontrado`);
        }

        if (product.stock < item.quantity) {
            throw new Error(`Stock insuficiente para ${product.name}. Disponible: ${product.stock}`);
        }

        const itemTotal = product.price * item.quantity;
        total += itemTotal;

        productDetails.push({
            ...item,
            price: product.price,
            name: product.name
        });
    }

    // Crear la orden
    const order = await createOrder(user.id, total);

    // Crear los items de la orden y actualizar stock
    for (const item of productDetails) {
        await createOrderItem(order.id, item.product_id, item.quantity, item.price);
        await updateStock(item.product_id, item.quantity);
    }

    // Obtener la orden completa con sus items
    const fullOrder = await getOrderById(order.id, user.id);

    return fullOrder;
};

export const getOrdersByUserService = async (user) => {
    if (!user || !user.id) {
        throw new Error('Usuario no autenticado');
    }

    const orders = await getOrdersByUser(user.id);
    return orders;
};

export const getOrderByIdService = async (orderId, user) => {
    let order;

    if (user.role === 'admin') {
        order = await getOrderById(orderId);
    } else {
        order = await getOrderById(orderId, user.id);
    }

    if (!order) {
        throw new Error('Pedido no encontrado');
    }

    return order;
};

export const getAllOrdersService = async (user) => {
    if (user.role !== 'admin') {
        throw new Error('No tienes permisos para ver todos los pedidos');
    }

    const orders = await getAllOrders();
    return orders;
};

export const updateOrderStatusService = async (orderId, status, user) => {
    // Validar que el estado sea válido
    const validStatuses = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'];
    if (!validStatuses.includes(status)) {
        throw new Error('Estado no válido');
    }

    // Obtener el pedido (sin restricción de usuario para verificar propiedad)
    let order;

    try {
        // Intentar obtener el pedido como admin (sin filtro de usuario)
        order = await getOrderById(orderId);
    } catch (error) {
        throw new Error('Pedido no encontrado');
    }

    if (!order) {
        throw new Error('Pedido no encontrado');
    }

    // Verificar permisos
    const isAdmin = user.role === 'admin';
    const isOwner = order.user_id === user.id || order.userId === user.id;

    // Si no es admin ni dueño del pedido
    if (!isAdmin && !isOwner) {
        throw new Error('No tienes permisos para modificar este pedido');
    }

    // Si es cliente (dueño del pedido)
    if (!isAdmin && isOwner) {
        // Los clientes solo pueden cancelar pedidos
        if (status !== 'cancelado') {
            throw new Error('Los clientes solo pueden cancelar pedidos');
        }

        // Solo pueden cancelar si está pendiente
        const orderStatus = order.status || order.estado;
        if (orderStatus !== 'pendiente') {
            throw new Error('Solo puedes cancelar pedidos que estén en estado pendiente');
        }

        // Cancelar pedido y restaurar stock
        const updatedOrder = await updateOrderStatus(orderId, 'cancelado');

        // Restaurar stock de los productos (necesitas implementar restoreStock en productModel.js)
        if (order.items && order.items.length > 0) {
            for (const item of order.items) {
                if (item.product_id && item.quantity) {
                    try {
                        await restoreStock(item.product_id, item.quantity);
                    } catch (error) {
                        console.error(`Error restaurando stock del producto ${item.product_id}:`, error);
                    }
                }
            }
        }

        return updatedOrder;
    }

    // Si es admin, puede cambiar a cualquier estado
    if (isAdmin) {
        // Si se cancela, restaurar stock
        const currentStatus = order.status || order.estado;
        if (status === 'cancelado' && currentStatus !== 'cancelado') {
            // Restaurar stock de los productos
            if (order.items && order.items.length > 0) {
                for (const item of order.items) {
                    if (item.product_id && item.quantity) {
                        try {
                            await restoreStock(item.product_id, item.quantity);
                        } catch (error) {
                            console.error(`Error restaurando stock del producto ${item.product_id}:`, error);
                        }
                    }
                }
            }
        }

        const updatedOrder = await updateOrderStatus(orderId, status);
        return updatedOrder;
    }

    throw new Error('No tienes permisos para realizar esta acción');
};