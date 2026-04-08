import pool from "../config/db.js";

export const createUser = async (name, email, password, role) => {
    const query = `
    INSERT INTO dogcare.users (name, email, password, role)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
    const values = [name, email, password, role];
    const result = await pool.query(query, values);
    return result.rows[0];
};

export const findUserByEmail = async (email) => {
    const result = await pool.query(
        "SELECT * FROM dogcare.users WHERE email = $1",
        [email]
    );
    return result.rows[0];
};