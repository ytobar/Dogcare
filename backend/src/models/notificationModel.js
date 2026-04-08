import pool from "../config/db.js";

export const createNotification = async (user_id, message, type) => {
    const query = `
    INSERT INTO dogcare.notifications (user_id, message, type)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;
    const result = await pool.query(query, [user_id, message, type]);
    return result.rows[0];
};

export const getUserNotifications = async (user_id) => {
    const query = `
    SELECT * FROM dogcare.notifications
    WHERE user_id = $1
    ORDER BY created_at DESC;
  `;
    const result = await pool.query(query, [user_id]);
    return result.rows;
};