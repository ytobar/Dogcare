// backend/src/models/petModel.js
import pool from '../config/db.js';

export const createPet = async (petData, ownerId) => {
    const { name, breed, age, weight, photo, birth_date, color, allergies, neutered, microchip } = petData;

    const result = await pool.query(
        `INSERT INTO dogcare.pets (name, breed, age, weight, photo, owner_id, birth_date, color, allergies, neutered, microchip, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
         RETURNING *`,
        [name, breed, age, weight, photo, ownerId, birth_date, color, allergies, neutered, microchip]
    );

    return result.rows[0];
};

export const getPetsByOwner = async (ownerId) => {
    const result = await pool.query(
        `SELECT * FROM dogcare.pets WHERE owner_id = $1 ORDER BY created_at DESC`,
        [ownerId]
    );
    return result.rows;
};

export const getPetById = async (id, ownerId = null) => {
    let query = `SELECT * FROM dogcare.pets WHERE id = $1`;
    let params = [id];

    if (ownerId) {
        query += ` AND owner_id = $2`;
        params.push(ownerId);
    }

    const result = await pool.query(query, params);
    return result.rows[0];
};

export const updatePet = async (id, petData, ownerId) => {
    const {
        name, breed, age, weight, photo,
        birth_date, color, allergies, neutered, microchip
    } = petData;

    const result = await pool.query(
        `UPDATE dogcare.pets 
         SET name = COALESCE($1, name),
             breed = COALESCE($2, breed),
             age = COALESCE($3, age),
             weight = COALESCE($4, weight),
             photo = COALESCE($5, photo),
             birth_date = COALESCE($6, birth_date),
             color = COALESCE($7, color),
             allergies = COALESCE($8, allergies),
             neutered = COALESCE($9, neutered),
             microchip = COALESCE($10, microchip)
         WHERE id = $11 AND owner_id = $12
         RETURNING *`,
        [name, breed, age, weight, photo, birth_date, color, allergies, neutered, microchip, id, ownerId]
    );

    return result.rows[0];
};

export const deletePet = async (id, ownerId) => {
    const result = await pool.query(
        `DELETE FROM dogcare.pets WHERE id = $1 AND owner_id = $2 RETURNING *`,
        [id, ownerId]
    );
    return result.rows[0];
};