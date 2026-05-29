// backend/src/models/userModel.js
import pool from '../config/db.js';

export const createUser = async (name, email, hashedPassword, role) => {
    const result = await pool.query(
        `INSERT INTO dogcare.users (name, email, password, role, is_verified, created_at) 
         VALUES ($1, $2, $3, $4, $5, NOW()) 
         RETURNING id, name, email, role, is_verified, created_at`,
        [name, email, hashedPassword, role, true]
    );
    return result.rows[0];
};

export const findUserByEmail = async (email) => {
    const result = await pool.query(
        `SELECT id, name, email, password, role, login_attempts, is_verified 
         FROM dogcare.users 
         WHERE email = $1`,
        [email]
    );
    return result.rows[0];
};

export const getUserById = async (id) => {
    const result = await pool.query(
        `SELECT id, name, email, role, is_verified, created_at 
         FROM dogcare.users 
         WHERE id = $1`,
        [id]
    );
    return result.rows[0];
};

export const updateLoginAttempts = async (email, attempts) => {
    await pool.query(
        `UPDATE dogcare.users SET login_attempts = $1 WHERE email = $2`,
        [attempts, email]
    );
};

// ========== FUNCIONES PARA ADMINISTRADOR ==========

// Obtener todos los usuarios (solo admin)
export const getAllUsers = async () => {
    const result = await pool.query(
        `SELECT id, name, email, phone, role, is_verified, created_at 
         FROM dogcare.users 
         ORDER BY created_at DESC`
    );
    return result.rows;
};

// Actualizar usuario (solo admin)
export const updateUser = async (id, userData) => {
    const { name, email, phone, role } = userData;
    const result = await pool.query(
        `UPDATE dogcare.users 
         SET name = COALESCE($1, name),
             email = COALESCE($2, email),
             phone = COALESCE($3, phone),
             role = COALESCE($4, role)
         WHERE id = $5
         RETURNING id, name, email, phone, role, is_verified, created_at`,
        [name, email, phone, role, id]
    );
    return result.rows[0];
};

// Eliminar usuario (solo admin)
export const deleteUserById = async (id) => {
    const result = await pool.query(
        'DELETE FROM dogcare.users WHERE id = $1 RETURNING id',
        [id]
    );
    return result.rows[0];
};

// Obtener mascotas de un usuario (solo admin)
export const getUserPets = async (userId) => {
    const result = await pool.query(
        `SELECT id, name, breed, age, weight, photo, created_at 
         FROM dogcare.pets 
         WHERE owner_id = $1 
         ORDER BY created_at DESC`,
        [userId]
    );
    return result.rows;
};

// Obtener citas de un usuario (solo admin)
export const getUserAppointments = async (userId) => {
    const result = await pool.query(
        `SELECT a.*, p.name as pet_name 
         FROM dogcare.appointments a
         JOIN dogcare.pets p ON a.pet_id = p.id
         WHERE a.user_id = $1 
         ORDER BY a.appointment_date DESC`,
        [userId]
    );
    return result.rows;
};

// Marcar cita como completada
