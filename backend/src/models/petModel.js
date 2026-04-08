import pool from "../config/db.js";

export const createPet = async (name, breed, age, weight, photo, owner_id) => {
    const query = `
    INSERT INTO pets (name, breed, age, weight, photo, owner_id)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *;
  `;
    const values = [name, breed, age, weight, photo, owner_id];
    const result = await pool.query(query, values);
    return result.rows[0];
};

export const getPetsByUser = async (owner_id) => {
    const query = "SELECT * FROM pets WHERE owner_id = $1";
    const result = await pool.query(query, [owner_id]);
    return result.rows;
};