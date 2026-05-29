// backend-nuevo/src/config/db.js
import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: false,
    connectionTimeoutMillis: 5000,
    // ✅ CONFIGURACIÓN MUY RESTRICTIVA
    max: 1, // ¡Solo 1 conexión máxima!
    min: 0,
    idleTimeoutMillis: 1000, // Cerrar conexiones inactivas en 1 segundo
    allowExitOnIdle: true,
    // ✅ No mantener conexiones
    keepAlive: false,
    // ✅ Tiempo de vida de la conexión
    statementTimeout: 5000,
    query_timeout: 5000,
});

// Probar conexión
const testConnection = async () => {
    let client;
    try {
        client = await pool.connect();
        console.log('✅ Conectado a PostgreSQL (filess.io)');

        await client.query('SET search_path TO dogcare, public');
        console.log('📦 Esquema dogcare configurado');

        // Siempre liberar la conexión inmediatamente
        client.release();
    } catch (err) {
        console.error('❌ Error conectando a PostgreSQL:', err.message);
        console.error('Verifica tus credenciales en .env');
    }
};

// ✅ Función para obtener una conexión y asegurar su liberación
export const getQuery = async (text, params) => {
    const client = await pool.connect();
    try {
        const result = await client.query(text, params);
        return result;
    } finally {
        client.release(); // Siempre liberar
    }
};

testConnection();

export default pool;