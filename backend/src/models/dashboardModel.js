import pool from "../config/db.js";

export const getStats = async () => {
    const users = await pool.query("SELECT COUNT(*) FROM dogcare.users");
    const pets = await pool.query("SELECT COUNT(*) FROM dogcare.pets");
    const appointments = await pool.query("SELECT COUNT(*) FROM dogcare.appointments");
    const sales = await pool.query("SELECT COALESCE(SUM(total),0) FROM dogcare.orders");

    return {
        users: users.rows[0].count,
        pets: pets.rows[0].count,
        appointments: appointments.rows[0].count,
        total_sales: sales.rows[0].coalesce,
    };
};

export const topProducts = async () => {
    const query = `
    SELECT p.name, SUM(oi.quantity) as total_sold
    FROM dogcare.order_items oi
    JOIN dogcare.products p ON p.id = oi.product_id
    GROUP BY p.name
    ORDER BY total_sold DESC
    LIMIT 5;
  `;
    const result = await pool.query(query);
    return result.rows;
};