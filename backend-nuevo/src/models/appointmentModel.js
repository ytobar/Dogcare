// src/models/appointmentModel.js
import pool from '../config/db.js';

export const createAppointment = async (appointmentData, userId) => {
    const { pet_id, service_type, appointment_date, veterinario_id, notes } = appointmentData;

    const result = await pool.query(
        `INSERT INTO dogcare.appointments (pet_id, user_id, service_type, appointment_date, status, veterinario_id, notes, created_at)
         VALUES ($1, $2, $3, $4, 'pendiente', $5, $6, NOW())
         RETURNING *`,
        [pet_id, userId, service_type, appointment_date, veterinario_id || null, notes || null]
    );

    return result.rows[0];
};

export const getAppointmentsByUser = async (userId) => {
    const result = await pool.query(
        `SELECT a.*, p.name as pet_name, 
                TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                TO_CHAR(a.appointment_date, 'HH24:MI') as hora
         FROM dogcare.appointments a
         JOIN dogcare.pets p ON a.pet_id = p.id
         WHERE a.user_id = $1 
         ORDER BY a.appointment_date DESC`,
        [userId]
    );
    return result.rows;
};

export const getAppointmentById = async (id, userId = null, veterinarioId = null) => {
    let query = `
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
    let params = [id];
    let paramIndex = 2;

    if (userId) {
        query += ` AND a.user_id = $${paramIndex}`;
        params.push(userId);
        paramIndex++;
    }

    if (veterinarioId) {
        query += ` AND a.veterinario_id = $${paramIndex}`;
        params.push(veterinarioId);
        paramIndex++;
    }

    const result = await pool.query(query, params);
    return result.rows[0];
};

export const updateAppointmentStatus = async (id, status, userId = null, veterinarioId = null) => {
    let query = `UPDATE dogcare.appointments SET status = $1 WHERE id = $2`;
    let params = [status, id];
    let paramIndex = 3;

    if (userId) {
        query += ` AND user_id = $${paramIndex}`;
        params.push(userId);
        paramIndex++;
    }

    if (veterinarioId) {
        query += ` AND veterinario_id = $${paramIndex}`;
        params.push(veterinarioId);
        paramIndex++;
    }

    query += ` RETURNING *`;

    const result = await pool.query(query, params);
    return result.rows[0];
};

export const getAllAppointments = async () => {
    const result = await pool.query(
        `SELECT a.*, p.name as pet_name, u.name as owner_name, v.name as veterinarian_name,
                TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                TO_CHAR(a.appointment_date, 'HH24:MI') as hora
         FROM dogcare.appointments a
         JOIN dogcare.pets p ON a.pet_id = p.id
         JOIN dogcare.users u ON a.user_id = u.id
         LEFT JOIN dogcare.users v ON a.veterinario_id = v.id
         ORDER BY a.appointment_date DESC`
    );
    return result.rows;
};

export const getAppointmentsByVeterinarian = async (veterinarioId) => {
    const result = await pool.query(
        `SELECT a.*, p.name as pet_name, p.breed, p.age, p.weight,
                u.name as owner_name, u.email as owner_email, u.phone as owner_phone,
                TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha_formateada,
                TO_CHAR(a.appointment_date, 'HH24:MI') as hora,
                DATE(a.appointment_date) as fecha
         FROM dogcare.appointments a
         JOIN dogcare.pets p ON a.pet_id = p.id
         JOIN dogcare.users u ON a.user_id = u.id
         WHERE a.veterinario_id = $1
         ORDER BY a.appointment_date ASC`,
        [veterinarioId]
    );
    return result.rows;
};

// En backend/src/models/appointmentModel.js
// En backend-nuevo/src/models/appointmentModel.js

export const getAppointmentsByDate = async (veterinarioId, fecha) => {
    try {
        console.log(`🔍 Buscando citas para veterinario ${veterinarioId} en fecha ${fecha}`);

        // ✅ MODIFICADO: Eliminé a.notes porque no existe en la tabla
        const query = `
            SELECT 
                a.id,
                a.appointment_date,
                TO_CHAR(a.appointment_date, 'HH24:MI') as hora,
                a.service_type,
                a.status,
                p.id as pet_id,
                p.name as pet_name,
                p.photo as pet_photo,
                u.id as owner_id,
                u.name as owner_name,
                u.email as owner_email,
                u.phone as owner_phone
            FROM dogcare.appointments a
            JOIN dogcare.pets p ON a.pet_id = p.id
            JOIN dogcare.users u ON a.user_id = u.id
            WHERE a.veterinario_id = $1 
                AND DATE(a.appointment_date) = $2::date
                AND a.status != 'cancelada'
            ORDER BY a.appointment_date ASC
        `;

        const result = await pool.query(query, [veterinarioId, fecha]);

        console.log(`✅ Encontradas ${result.rows.length} citas`);

        // Mostrar detalles de las citas encontradas
        if (result.rows.length > 0) {
            result.rows.forEach(cita => {
                console.log(`   - ${cita.hora}: ${cita.pet_name} (${cita.status})`);
            });
        }

        return result.rows;
    } catch (error) {
        console.error('❌ Error en getAppointmentsByDate:', error);
        throw error;
    }
};