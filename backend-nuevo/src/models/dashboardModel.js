// src/models/dashboardModel.js
import pool from '../config/db.js';

// Estadísticas para cliente
export const getClientStats = async (userId) => {
    const result = await pool.query(`
        SELECT 
            (SELECT COUNT(*) FROM dogcare.pets WHERE owner_id = $1) as total_pets,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE user_id = $1) as total_appointments,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE user_id = $1 AND status = 'pendiente') as pending_appointments,
            (SELECT COUNT(*) FROM dogcare.orders WHERE user_id = $1) as total_orders,
            (SELECT COALESCE(SUM(total), 0) FROM dogcare.orders WHERE user_id = $1) as total_spent
    `, [userId]);
    return result.rows[0];
};

// Estadísticas para veterinario
export const getVeterinarianStats = async () => {
    const result = await pool.query(`
        SELECT 
            (SELECT COUNT(*) FROM dogcare.appointments WHERE service_type = 'veterinaria') as total_appointments,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE service_type = 'veterinaria' AND status = 'pendiente') as pending_appointments,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE service_type = 'veterinaria' AND status = 'completada') as completed_appointments,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE service_type = 'veterinaria' AND appointment_date >= NOW() - INTERVAL '30 days') as last_30_days,
            (SELECT COUNT(DISTINCT user_id) FROM dogcare.appointments WHERE service_type = 'veterinaria') as unique_clients
    `);
    return result.rows[0];
};

// Estadísticas para cuidador
export const getCaregiverStats = async () => {
    const result = await pool.query(`
        SELECT 
            (SELECT COUNT(*) FROM dogcare.appointments WHERE service_type = 'cuidado') as total_appointments,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE service_type = 'cuidado' AND status = 'pendiente') as pending_appointments,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE service_type = 'cuidado' AND status = 'completada') as completed_appointments,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE service_type = 'cuidado' AND appointment_date >= NOW() - INTERVAL '30 days') as last_30_days,
            (SELECT COUNT(DISTINCT user_id) FROM dogcare.appointments WHERE service_type = 'cuidado') as unique_clients
    `);
    return result.rows[0];
};

// Estadísticas para admin
export const getAdminStats = async () => {
    const result = await pool.query(`
        SELECT 
            (SELECT COUNT(*) FROM dogcare.users) as total_users,
            (SELECT COUNT(*) FROM dogcare.users WHERE role = 'cliente') as total_clients,
            (SELECT COUNT(*) FROM dogcare.users WHERE role = 'veterinario') as total_veterinarians,
            (SELECT COUNT(*) FROM dogcare.users WHERE role = 'cuidador') as total_caregivers,
            (SELECT COUNT(*) FROM dogcare.pets) as total_pets,
            (SELECT COUNT(*) FROM dogcare.appointments) as total_appointments,
            (SELECT COUNT(*) FROM dogcare.appointments WHERE status = 'pendiente') as pending_appointments,
            (SELECT COUNT(*) FROM dogcare.orders) as total_orders,
            (SELECT COALESCE(SUM(total), 0) FROM dogcare.orders) as total_revenue,
            (SELECT COUNT(*) FROM dogcare.products) as total_products,
            (SELECT COUNT(*) FROM dogcare.products WHERE stock < 10) as low_stock_products
    `);
    return result.rows[0];
};

// Citas recientes
export const getRecentAppointments = async (userId = null, limit = 10) => {
    let query = `
        SELECT a.*, p.name as pet_name, u.name as owner_name
        FROM dogcare.appointments a
        JOIN dogcare.pets p ON a.pet_id = p.id
        JOIN dogcare.users u ON a.user_id = u.id
    `;
    let params = [];

    if (userId) {
        query += ` WHERE a.user_id = $1`;
        params.push(userId);
    }

    query += ` ORDER BY a.appointment_date DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    const result = await pool.query(query, params);
    return result.rows;
};

// Productos más vendidos
export const getTopProducts = async (limit = 5) => {
    const result = await pool.query(`
        SELECT p.id, p.name, p.price, COALESCE(SUM(oi.quantity), 0) as total_sold
        FROM dogcare.products p
        LEFT JOIN dogcare.order_items oi ON p.id = oi.product_id
        GROUP BY p.id, p.name, p.price
        ORDER BY total_sold DESC
        LIMIT $1
    `, [limit]);
    return result.rows;
};

// Ventas por mes
export const getMonthlySales = async () => {
    const result = await pool.query(`
        SELECT 
            DATE_TRUNC('month', created_at) as month,
            COUNT(*) as total_orders,
            COALESCE(SUM(total), 0) as total_sales
        FROM dogcare.orders
        WHERE created_at >= NOW() - INTERVAL '12 months'
        GROUP BY DATE_TRUNC('month', created_at)
        ORDER BY month DESC
        LIMIT 6
    `);
    return result.rows;
};

// Citas por tipo de servicio
export const getAppointmentsByServiceType = async () => {
    const result = await pool.query(`
        SELECT 
            service_type,
            COUNT(*) as count,
            COUNT(CASE WHEN status = 'pendiente' THEN 1 END) as pending,
            COUNT(CASE WHEN status = 'completada' THEN 1 END) as completed,
            COUNT(CASE WHEN status = 'cancelada' THEN 1 END) as cancelled
        FROM dogcare.appointments
        GROUP BY service_type
    `);
    return result.rows;
};