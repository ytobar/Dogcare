import pool from "../config/db.js";

export const getProducts = async () => {
    const result = await pool.query("SELECT * FROM dogcare.products");
    return result.rows;
};

export const createProduct = async (name, description, price, stock) => {
    const query = `
    INSERT INTO dogcare.products (name, description, price, stock)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
    const result = await pool.query(query, [name, description, price, stock]);
    return result.rows[0];
};