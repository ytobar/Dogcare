// src/models/notificationModel.js
import pool from '../config/db.js';

export const createNotification = async (userId, message, type) => {
    const result = await pool.query(
        `INSERT INTO dogcare.notifications (user_id, message, type, is_read, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         RETURNING *`,
        [userId, message, type, false]
    );
    return result.rows[0];
};

export const getNotificationsByUser = async (userId, limit = 20) => {
    const result = await pool.query(
        `SELECT * FROM dogcare.notifications 
         WHERE user_id = $1 
         ORDER BY created_at DESC 
         LIMIT $2`,
        [userId, limit]
    );
    return result.rows;
};

export const getUnreadCount = async (userId) => {
    const result = await pool.query(
        `SELECT COUNT(*) FROM dogcare.notifications 
         WHERE user_id = $1 AND is_read = false`,
        [userId]
    );
    return parseInt(result.rows[0].count);
};

export const markAsRead = async (notificationId, userId) => {
    const result = await pool.query(
        `UPDATE dogcare.notifications 
         SET is_read = true 
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [notificationId, userId]
    );
    return result.rows[0];
};

export const markAllAsRead = async (userId) => {
    const result = await pool.query(
        `UPDATE dogcare.notifications 
         SET is_read = true 
         WHERE user_id = $1 AND is_read = false
         RETURNING *`,
        [userId]
    );
    return result.rows;
};

export const deleteNotification = async (notificationId, userId) => {
    const result = await pool.query(
        `DELETE FROM dogcare.notifications 
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [notificationId, userId]
    );
    return result.rows[0];
};

export const deleteAllNotifications = async (userId) => {
    const result = await pool.query(
        `DELETE FROM dogcare.notifications 
         WHERE user_id = $1
         RETURNING *`,
        [userId]
    );
    return result.rows;
};