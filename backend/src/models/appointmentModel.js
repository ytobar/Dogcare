import pool from "../config/db.js";

export const createAppointment = async (
    pet_id,
    user_id,
    service_type,
    appointment_date
) => {
    const query = `
    INSERT INTO dogcare.appointments (pet_id, user_id, service_type, appointment_date)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
    const values = [pet_id, user_id, service_type, appointment_date];
    const result = await pool.query(query, values);
    return result.rows[0];
};

export const getAppointmentsByUser = async (user_id) => {
    const query = `
    SELECT * FROM dogcare.appointments
    WHERE user_id = $1
    ORDER BY appointment_date;
  `;
    const result = await pool.query(query, [user_id]);
    return result.rows;
};

export const checkDuplicateAppointment = async (pet_id, appointment_date) => {
    const query = `
    SELECT * FROM dogcare.appointments
    WHERE pet_id = $1 AND appointment_date = $2;
  `;
    const result = await pool.query(query, [pet_id, appointment_date]);
    return result.rows.length > 0;
};