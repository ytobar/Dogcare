// src/models/orderModel.js
import pool from '../config/db.js';

export const createOrder = async (userId, total) => {
    const result = await pool.query(
        `INSERT INTO dogcare.orders (user_id, total, created_at)
         VALUES ($1, $2, NOW())
         RETURNING *`,
        [userId, total]
    );
    return result.rows[0];
};

export const createOrderItem = async (orderId, productId, quantity, price) => {
    const result = await pool.query(
        `INSERT INTO dogcare.order_items (order_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [orderId, productId, quantity, price]
    );
    return result.rows[0];
};

export const getOrdersByUser = async (userId) => {
    const result = await pool.query(
        `SELECT o.*, 
                json_agg(json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'price', oi.price, 'name', p.name)) as items
         FROM dogcare.orders o
         LEFT JOIN dogcare.order_items oi ON o.id = oi.order_id
         LEFT JOIN dogcare.products p ON oi.product_id = p.id
         WHERE o.user_id = $1
         GROUP BY o.id
         ORDER BY o.created_at DESC`,
        [userId]
    );
    return result.rows;
};

export const getOrderById = async (orderId, userId = null) => {
    let query = `
        SELECT o.*, 
               json_agg(json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'price', oi.price, 'name', p.name)) as items
        FROM dogcare.orders o
        LEFT JOIN dogcare.order_items oi ON o.id = oi.order_id
        LEFT JOIN dogcare.products p ON oi.product_id = p.id
        WHERE o.id = $1
    `;
    let params = [orderId];

    if (userId) {
        query += ` AND o.user_id = $2`;
        params.push(userId);
    }

    query += ` GROUP BY o.id`;

    const result = await pool.query(query, params);
    return result.rows[0];
};

export const getAllOrders = async () => {
    const result = await pool.query(
        `SELECT o.*, u.name as user_name, u.email as user_email,
                json_agg(json_build_object('product_id', oi.product_id, 'quantity', oi.quantity, 'price', oi.price)) as items
         FROM dogcare.orders o
         JOIN dogcare.users u ON o.user_id = u.id
         LEFT JOIN dogcare.order_items oi ON o.id = oi.order_id
         GROUP BY o.id, u.name, u.email
         ORDER BY o.created_at DESC`
    );
    return result.rows;
};

export const updateOrderStatus = async (orderId, status) => {
    const result = await pool.query(
        `UPDATE dogcare.orders 
         SET status = $1 
         WHERE id = $2 
         RETURNING *`,
        [status, orderId]
    );
    return result.rows[0];
};