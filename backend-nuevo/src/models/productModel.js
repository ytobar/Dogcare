// src/models/productModel.js
import pool from '../config/db.js';

export const createProduct = async (productData) => {
    const { name, description, price, stock, image_url, category, featured } = productData;

    const result = await pool.query(
        `INSERT INTO dogcare.products (name, description, price, stock, image_url, category, featured, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
         RETURNING *`,
        [name, description, price, stock, image_url || null, category || 'general', featured || false]
    );

    return result.rows[0];
};

export const getAllProducts = async () => {
    const result = await pool.query(
        `SELECT * FROM dogcare.products ORDER BY created_at DESC`
    );
    return result.rows;
};

export const getProductById = async (id) => {
    const result = await pool.query(
        `SELECT * FROM dogcare.products WHERE id = $1`,
        [id]
    );
    return result.rows[0];
};

export const updateProduct = async (id, productData) => {
    const { name, description, price, stock, image_url, category, featured } = productData;

    const result = await pool.query(
        `UPDATE dogcare.products 
         SET name = COALESCE($1, name),
             description = COALESCE($2, description),
             price = COALESCE($3, price),
             stock = COALESCE($4, stock),
             image_url = COALESCE($5, image_url),
             category = COALESCE($6, category),
             featured = COALESCE($7, featured)
         WHERE id = $8
         RETURNING *`,
        [name, description, price, stock, image_url, category, featured, id]
    );

    return result.rows[0];
};

export const deleteProduct = async (id) => {
    const result = await pool.query(
        `DELETE FROM dogcare.products WHERE id = $1 RETURNING *`,
        [id]
    );
    return result.rows[0];
};

export const updateStock = async (id, quantity) => {
    const result = await pool.query(
        `UPDATE dogcare.products 
         SET stock = stock - $1 
         WHERE id = $2 AND stock >= $1
         RETURNING *`,
        [quantity, id]
    );
    return result.rows[0];
};

export const restoreStock = async (productId, quantity) => {
    const result = await pool.query(
        `UPDATE dogcare.products 
         SET stock = stock + $1 
         WHERE id = $2
         RETURNING *`,
        [quantity, productId]
    );

    if (result.rows.length === 0) {
        throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    return result.rows[0];
};