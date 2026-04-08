import pool from "../config/db.js";

export const createOrder = async (user_id, total) => {
    const query = `
    INSERT INTO dogcare.orders (user_id, total)
    VALUES ($1, $2)
    RETURNING *;
  `;
    const result = await pool.query(query, [user_id, total]);
    return result.rows[0];
};

export const createOrderItem = async (order_id, product_id, quantity, price) => {
    const query = `
    INSERT INTO dogcare.order_items (order_id, product_id, quantity, price)
    VALUES ($1, $2, $3, $4);
  `;
    await pool.query(query, [order_id, product_id, quantity, price]);
};

export const getProductById = async (id) => {
    const result = await pool.query(
        "SELECT * FROM dogcare.products WHERE id = $1",
        [id]
    );
    return result.rows[0];
};

export const updateStock = async (id, newStock) => {
    await pool.query(
        "UPDATE dogcare.products SET stock = $1 WHERE id = $2",
        [newStock, id]
    );
};