// backend-nuevo/src/index.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

// Importar rutas
import authRoutes from './routes/authRoutes.js';
import petRoutes from './routes/petRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import userRoutes from './routes/userRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { verifyToken } from './controllers/authController.js';
import pool from './config/db.js';
import { setEmitNotification } from './services/notificationService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Crear servidor HTTP y Socket.IO
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: 'http://localhost:5173',
        credentials: true
    }
});

// Almacenar conexiones de usuarios
const userSockets = new Map();

// ========== CHAT EN TIEMPO REAL CON PERSISTENCIA ==========

// Función para guardar mensaje en BD
async function guardarMensaje(fromUserId, toUserId, mensaje) {
    try {
        const result = await pool.query(
            `INSERT INTO dogcare.mensajes_chat (from_user_id, to_user_id, mensaje, created_at)
             VALUES ($1, $2, $3, NOW())
             RETURNING id, created_at`,
            [fromUserId, toUserId, mensaje]
        );

        // Actualizar o crear conversación
        const user1 = Math.min(fromUserId, toUserId);
        const user2 = Math.max(fromUserId, toUserId);

        await pool.query(
            `INSERT INTO dogcare.conversaciones (user1_id, user2_id, ultimo_mensaje, ultimo_mensaje_fecha, updated_at)
             VALUES ($1, $2, $3, NOW(), NOW())
             ON CONFLICT (user1_id, user2_id) 
             DO UPDATE SET 
                ultimo_mensaje = $3, 
                ultimo_mensaje_fecha = NOW(), 
                updated_at = NOW()`,
            [user1, user2, mensaje]
        );

        return result.rows[0];
    } catch (error) {
        console.error('❌ Error guardando mensaje:', error);
        return null;
    }
}

// Función para cargar historial desde BD
async function cargarHistorial(userId, otherUserId) {
    try {
        const result = await pool.query(
            `SELECT id, from_user_id, to_user_id, mensaje, leido, created_at as timestamp
             FROM dogcare.mensajes_chat
             WHERE (from_user_id = $1 AND to_user_id = $2)
                OR (from_user_id = $2 AND to_user_id = $1)
             ORDER BY created_at ASC
             LIMIT 100`,
            [userId, otherUserId]
        );

        return result.rows.map(msg => ({
            id: msg.id,
            fromUserId: msg.from_user_id,
            toUserId: msg.to_user_id,
            message: msg.mensaje,
            leido: msg.leido,
            timestamp: msg.timestamp
        }));
    } catch (error) {
        console.error('❌ Error cargando historial:', error);
        return [];
    }
}

// Función para marcar mensajes como leídos
async function marcarComoLeidos(userId, otherUserId) {
    try {
        const result = await pool.query(
            `UPDATE dogcare.mensajes_chat 
             SET leido = true 
             WHERE to_user_id = $1 AND from_user_id = $2 AND leido = false
             RETURNING id`,
            [userId, otherUserId]
        );
        if (result.rowCount > 0) {
            console.log(`📖 Marcados ${result.rowCount} mensajes como leídos`);
        }
    } catch (error) {
        console.error('❌ Error marcando mensajes:', error);
    }
}

// Función para emitir notificaciones en tiempo real
export const emitNotification = (userId, notification) => {
    const socketId = userSockets.get(userId);
    if (socketId) {
        io.to(socketId).emit('new-notification', notification);
        console.log(`📢 Notificación en tiempo real enviada a usuario ${userId}`);
    }
};

// Configurar Socket.IO con persistencia
io.on('connection', (socket) => {
    console.log('🔌 Nuevo cliente conectado:', socket.id);

    socket.on('register-user', (userId) => {
        userSockets.set(userId, socket.id);
        console.log(`👤 Usuario ${userId} registrado con socket ${socket.id}`);
    });

    // Unirse a una conversación específica
    socket.on('join-chat', async (data) => {
        const { userId, cuidadorId } = data;
        const roomId = [userId, cuidadorId].sort().join('-');
        socket.join(roomId);
        console.log(`💬 Usuario ${userId} se unió al chat ${roomId}`);

        // Cargar historial desde BD
        const messages = await cargarHistorial(userId, cuidadorId);

        // Enriquecer mensajes con nombres
        const messagesWithInfo = messages.map(msg => ({
            ...msg,
            fromName: msg.fromUserId === userId ? 'Tú' : (msg.fromUserId === cuidadorId ? 'Veterinario' : 'Otro'),
            fromRole: msg.fromUserId === userId ? 'veterinario' : 'cliente'
        }));

        socket.emit('chat-history', messagesWithInfo);
        console.log(`📜 Historial cargado desde BD: ${messagesWithInfo.length} mensajes`);

        // Marcar mensajes como leídos
        await marcarComoLeidos(userId, cuidadorId);

        // Notificar a la sala que los mensajes fueron leídos
        io.to(roomId).emit('messages-read', { userId, otherUserId: cuidadorId });
    });

    // Enviar mensaje
    socket.on('send-message', async (data) => {
        const { fromUserId, toUserId, message, fromName, fromRole } = data;
        const roomId = [fromUserId, toUserId].sort().join('-');

        console.log(`💬 Enviando mensaje de ${fromName} (${fromUserId}) a usuario ${toUserId}: "${message.substring(0, 50)}"`);

        // Guardar en BD
        const savedMsg = await guardarMensaje(fromUserId, toUserId, message);

        const newMessage = {
            id: savedMsg?.id || Date.now(),
            fromUserId: fromUserId,
            toUserId: toUserId,
            message: message,
            fromName: fromName,
            fromRole: fromRole,
            timestamp: new Date().toISOString(),
            leido: false
        };

        // Enviar a la sala (ambos usuarios)
        io.to(roomId).emit('new-message', newMessage);

        // Enviar notificación al destinatario si está conectado
        const toSocketId = userSockets.get(toUserId);
        if (toSocketId) {
            io.to(toSocketId).emit('chat-notification', {
                fromUserId,
                fromName,
                message: message.substring(0, 50),
                timestamp: new Date().toISOString()
            });
            console.log(`🔔 Notificación de chat enviada a usuario ${toUserId}`);
        } else {
            console.log(`⚠️ Usuario ${toUserId} no está conectado, mensaje guardado en BD`);
        }
    });

    // Marcar mensajes como leídos
    socket.on('mark-read', async (data) => {
        const { userId, otherUserId } = data;
        const roomId = [userId, otherUserId].sort().join('-');

        await marcarComoLeidos(userId, otherUserId);
        io.to(roomId).emit('messages-read', { userId, otherUserId });
        console.log(`📖 Mensajes marcados como leídos en sala ${roomId}`);
    });

    socket.on('disconnect', () => {
        for (const [userId, socketId] of userSockets.entries()) {
            if (socketId === socket.id) {
                userSockets.delete(userId);
                console.log(`👤 Usuario ${userId} desconectado`);
                break;
            }
        }
    });
});

// Pasar la función de emit a notificationService
setEmitNotification(emitNotification);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use((req, res, next) => {
    console.log(`📨 ${req.method} ${req.url}`);
    next();
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'DogCare API funcionando',
        timestamp: new Date().toISOString()
    });
});

// ========== RUTAS PÚBLICAS (sin autenticación) ==========

// Obtener cuidadores (PÚBLICO - para agendar citas)
app.get('/api/users/cuidadores', async (req, res) => {
    console.log('📋 Obteniendo lista pública de cuidadores...');
    try {
        const result = await pool.query(
            `SELECT id, name, email, phone, created_at 
             FROM dogcare.users 
             WHERE role = 'cuidador'
             ORDER BY name ASC`
        );
        console.log(`✅ Encontrados ${result.rows.length} cuidadores`);
        res.json({ success: true, cuidadores: result.rows });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Obtener veterinarios (PÚBLICO - para agendar citas)
app.get('/api/users/veterinarios', async (req, res) => {
    console.log('📋 Obteniendo lista pública de veterinarios...');
    try {
        const result = await pool.query(
            `SELECT id, name, email, phone, created_at 
             FROM dogcare.users 
             WHERE role = 'veterinario'
             ORDER BY name ASC`
        );
        console.log(`✅ Encontrados ${result.rows.length} veterinarios`);
        res.json({ success: true, veterinarios: result.rows });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ✅ NUEVA RUTA PÚBLICA: Obtener historial de mascota (para clientes)
app.get('/api/mascota/:id/historial', async (req, res) => {
    try {
        const { id } = req.params;

        console.log(`📋 Obteniendo historial de mascota ${id} para cliente`);

        const diagnosticos = await pool.query(
            `SELECT 
                d.id, 
                d.fecha,
                d.tipo,
                d.diagnostico,
                d.tratamiento,
                d.medicamentos,
                d.proxima_revision,
                d.notas,
                u.name as veterinario_name
             FROM dogcare.diagnosticos d
             LEFT JOIN dogcare.users u ON d.veterinario_id = u.id
             WHERE d.pet_id = $1
             ORDER BY d.fecha DESC
             LIMIT 20`,
            [id]
        );

        console.log(`📊 Encontrados ${diagnosticos.rows.length} diagnósticos`);

        const historial = diagnosticos.rows.map(d => ({
            id: d.id,
            fecha: d.fecha ? new Date(d.fecha).toLocaleDateString('es-ES') : 'Fecha no disponible',
            tipo: d.tipo === 'consulta' ? 'Consulta veterinaria' :
                d.tipo === 'vacunacion' ? 'Vacunación' :
                    d.tipo === 'emergencia' ? 'Emergencia' :
                        d.tipo === 'control' ? 'Control de seguimiento' :
                            d.tipo === 'cirugia' ? 'Cirugía' : 'Consulta general',
            diagnostico: d.diagnostico || 'Sin diagnóstico',
            tratamiento: d.tratamiento || 'No especificado',
            medicamentos: d.medicamentos || 'No especificados',
            proximaRevision: d.proxima_revision ? new Date(d.proxima_revision).toLocaleDateString('es-ES') : null,
            notas: d.notas || '',
            veterinario: d.veterinario_name || 'Veterinario'
        }));

        res.json({
            success: true,
            historial: historial
        });
    } catch (error) {
        console.error('❌ Error obteniendo historial de mascota:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== RUTA MODIFICADA: Disponibilidad del cuidador con horarios por defecto ==========
app.get('/api/cuidadores/:id/disponibilidad', async (req, res) => {
    console.log('📋 Obteniendo disponibilidad del cuidador');
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT dias FROM dogcare.cuidador_disponibilidad WHERE cuidador_id = $1`,
            [id]
        );

        // ✅ Si no hay disponibilidad configurada, devolver horarios por defecto
        if (result.rows.length === 0 || !result.rows[0]?.dias) {
            console.log('⚠️ Cuidador sin disponibilidad configurada, usando horarios por defecto');
            return res.json({
                success: true,
                disponibilidad: {
                    lunes: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"],
                    martes: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"],
                    miercoles: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"],
                    jueves: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"],
                    viernes: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"],
                    sabado: ["09:00", "10:00", "11:00"],
                    domingo: []
                }
            });
        }

        res.json({
            success: true,
            disponibilidad: result.rows[0]?.dias
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== RUTAS DE USUARIO (Avatar y Perfil) ==========

// Actualizar avatar del usuario
app.put('/api/users/avatar', verifyToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const { avatar } = req.body;

        if (!avatar) {
            return res.status(400).json({
                success: false,
                error: 'Se requiere la URL del avatar'
            });
        }

        const result = await pool.query(
            `UPDATE dogcare.users 
             SET avatar = $1 
             WHERE id = $2 
             RETURNING id, name, email, avatar, role`,
            [avatar, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Avatar actualizado exitosamente',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error actualizando avatar:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Obtener perfil completo del usuario
app.get('/api/users/perfil', verifyToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT id, name, email, phone, avatar, created_at, role 
             FROM dogcare.users 
             WHERE id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            user: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error obteniendo perfil:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Actualizar perfil del usuario (nombre, teléfono)
app.put('/api/users/perfil', verifyToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, phone } = req.body;

        const updates = [];
        const values = [];
        let paramIndex = 1;

        if (name) {
            updates.push(`name = $${paramIndex}`);
            values.push(name);
            paramIndex++;
        }
        if (phone) {
            updates.push(`phone = $${paramIndex}`);
            values.push(phone);
            paramIndex++;
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No hay datos para actualizar'
            });
        }

        const query = `UPDATE dogcare.users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, name, email, phone, avatar, role`;
        values.push(userId);

        const result = await pool.query(query, values);

        res.json({
            success: true,
            message: 'Perfil actualizado exitosamente',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error actualizando perfil:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ========== RUTAS DIRECTAS DE CUIDADOR (requieren autenticación) ==========

// Perfil del Cuidador
app.get('/api/cuidador/perfil', verifyToken, async (req, res) => {
    console.log('🚀 PERFIL DEL CUIDADOR');
    try {
        const cuidadorId = req.user.id;

        const perfilResult = await pool.query(
            `SELECT id, name, email, phone, avatar, created_at, is_verified
             FROM dogcare.users 
             WHERE id = $1`,
            [cuidadorId]
        );

        if (perfilResult.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Cuidador no encontrado' });
        }

        const user = perfilResult.rows[0];

        const statsResult = await pool.query(
            `SELECT 
                COUNT(*) as total_servicios,
                SUM(CASE WHEN status = 'completada' THEN 1 ELSE 0 END) as servicios_completados,
                SUM(CASE WHEN status = 'pendiente' THEN 1 ELSE 0 END) as servicios_pendientes
             FROM dogcare.appointments 
             WHERE veterinario_id = $1 AND service_type = 'cuidado'`,
            [cuidadorId]
        );

        const ratingResult = await pool.query(
            `SELECT COALESCE(AVG(calificacion), 0) as promedio 
             FROM dogcare.resenas 
             WHERE cuidador_id = $1`,
            [cuidadorId]
        );

        res.json({
            success: true,
            perfil: {
                id: user.id,
                nombre: user.name,
                email: user.email,
                telefono: user.phone || 'No registrado',
                avatar: user.avatar || 'https://randomuser.me/api/portraits/men/32.jpg',
                fecha_registro: user.created_at,
                verificado: user.is_verified,
                especialidad: 'Cuidado de mascotas',
                experiencia: '2 años',
                descripcion: 'Apasionado por el cuidado de animales, con experiencia en paseos y cuidado domiciliario.',
                estadisticas: {
                    total_servicios: parseInt(statsResult.rows[0]?.total_servicios || 0),
                    completados: parseInt(statsResult.rows[0]?.servicios_completados || 0),
                    pendientes: parseInt(statsResult.rows[0]?.servicios_pendientes || 0)
                },
                calificacion: parseFloat(ratingResult.rows[0]?.promedio || 0)
            }
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Actualizar Perfil del Cuidador
app.put('/api/cuidador/perfil', verifyToken, async (req, res) => {
    console.log('🚀 ACTUALIZAR PERFIL CUIDADOR');
    try {
        const cuidadorId = req.user.id;
        const { nombre, telefono, descripcion } = req.body;

        const updates = [];
        const values = [];
        let paramIndex = 1;

        if (nombre) {
            updates.push(`name = $${paramIndex}`);
            values.push(nombre);
            paramIndex++;
        }
        if (telefono) {
            updates.push(`phone = $${paramIndex}`);
            values.push(telefono);
            paramIndex++;
        }

        if (updates.length > 0) {
            const query = `UPDATE dogcare.users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, name, email, phone, avatar`;
            values.push(cuidadorId);

            const result = await pool.query(query, values);

            res.json({
                success: true,
                message: 'Perfil actualizado exitosamente',
                perfil: result.rows[0]
            });
        } else {
            res.json({ success: true, message: 'No hay cambios para actualizar' });
        }
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Dashboard
app.get('/api/cuidador/dashboard', verifyToken, async (req, res) => {
    console.log('🚀 DASHBOARD CUIDADOR');
    try {
        const cuidadorId = req.user.id;

        const totalServiciosResult = await pool.query(
            `SELECT COUNT(*) as total FROM dogcare.appointments 
             WHERE veterinario_id = $1 AND service_type = 'cuidado'`,
            [cuidadorId]
        );

        res.json({
            success: true,
            data: {
                totalServicios: parseInt(totalServiciosResult.rows[0]?.total || 0),
                serviciosActivos: 0,
                contrataciones: 0,
                ingresos: 0,
                actividadesRecientes: []
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Mis Servicios (servicios que el cuidador ofrece)
app.get('/api/cuidador/servicios', verifyToken, async (req, res) => {
    console.log('🚀 MIS SERVICIOS - Servicios ofrecidos por el cuidador');
    try {
        const cuidadorId = req.user.id;

        await pool.query(`
            CREATE TABLE IF NOT EXISTS dogcare.servicios_cuidador (
                id SERIAL PRIMARY KEY,
                cuidador_id INTEGER REFERENCES dogcare.users(id),
                titulo VARCHAR(100) NOT NULL,
                descripcion TEXT,
                precio INTEGER NOT NULL,
                duracion VARCHAR(50),
                categoria VARCHAR(50),
                estado VARCHAR(20) DEFAULT 'activo',
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `);

        let result = await pool.query(
            `SELECT * FROM dogcare.servicios_cuidador WHERE cuidador_id = $1 ORDER BY id ASC`,
            [cuidadorId]
        );

        let servicios = result.rows;

        if (servicios.length === 0) {
            await pool.query(
                `INSERT INTO dogcare.servicios_cuidador (cuidador_id, titulo, descripcion, precio, duracion, categoria, estado) VALUES
                ($1, 'Paseo de mascotas', 'Paseo de 30 minutos por el parque cercano', 25000, '30 minutos', 'paseo', 'activo'),
                ($1, 'Cuidado en casa', 'Cuidado de tu mascota en tu domicilio', 50000, '4 horas', 'cuidado', 'activo'),
                ($1, 'Baño y estética', 'Baño completo, corte de uñas y limpieza', 45000, '1 hora', 'baño', 'activo'),
                ($1, 'Adiestramiento básico', 'Entrenamiento en obediencia básica', 60000, '1 hora', 'adiestramiento', 'inactivo')`,
                [cuidadorId]
            );

            const newResult = await pool.query(
                `SELECT * FROM dogcare.servicios_cuidador WHERE cuidador_id = $1 ORDER BY id ASC`,
                [cuidadorId]
            );
            servicios = newResult.rows;
        }

        res.json({
            success: true,
            servicios: servicios,
            total: servicios.length,
            activos: servicios.filter(s => s.estado === 'activo').length
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Obtener un servicio específico por ID (para editar)
app.get('/api/cuidador/servicios/:id', verifyToken, async (req, res) => {
    console.log('🚀 OBTENER SERVICIO ESPECÍFICO');
    try {
        const { id } = req.params;
        const cuidadorId = req.user.id;

        const result = await pool.query(
            `SELECT * FROM dogcare.servicios_cuidador WHERE id = $1 AND cuidador_id = $2`,
            [id, cuidadorId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Servicio no encontrado' });
        }

        res.json({ success: true, servicio: result.rows[0] });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Actualizar un servicio
app.put('/api/cuidador/servicios/:id', verifyToken, async (req, res) => {
    console.log('🚀 ACTUALIZAR SERVICIO');
    try {
        const { id } = req.params;
        const cuidadorId = req.user.id;
        const { titulo, descripcion, precio, duracion, categoria, estado } = req.body;

        const result = await pool.query(
            `UPDATE dogcare.servicios_cuidador 
             SET titulo = $1, descripcion = $2, precio = $3, duracion = $4, categoria = $5, estado = $6, updated_at = NOW()
             WHERE id = $7 AND cuidador_id = $8
             RETURNING *`,
            [titulo, descripcion, precio, duracion, categoria, estado, id, cuidadorId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Servicio no encontrado' });
        }

        res.json({ success: true, message: 'Servicio actualizado', servicio: result.rows[0] });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Eliminar un servicio
app.delete('/api/cuidador/servicios/:id', verifyToken, async (req, res) => {
    console.log('🚀 ELIMINAR SERVICIO');
    try {
        const { id } = req.params;
        const cuidadorId = req.user.id;

        const result = await pool.query(
            `DELETE FROM dogcare.servicios_cuidador WHERE id = $1 AND cuidador_id = $2 RETURNING id`,
            [id, cuidadorId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Servicio no encontrado' });
        }

        res.json({ success: true, message: 'Servicio eliminado' });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Crear un nuevo servicio
// Servicios Contratados
app.get('/api/cuidador/contrataciones', verifyToken, async (req, res) => {
    console.log('🚀 CONTRATACIONES');
    try {
        const cuidadorId = req.user.id;

        const contratacionesResult = await pool.query(
            `SELECT 
                a.id,
                a.appointment_date,
                TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha,
                TO_CHAR(a.appointment_date, 'HH24:MI') as hora,
                a.status,
                a.notes,
                p.id as pet_id,
                p.name as pet_name,
                p.breed,
                u.id as owner_id,
                u.name as owner_name,
                u.email as owner_email,
                u.phone as owner_phone
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             JOIN dogcare.users u ON a.user_id = u.id
             WHERE a.veterinario_id = $1 AND a.service_type = 'cuidado'
             ORDER BY a.appointment_date DESC`,
            [cuidadorId]
        );

        const contrataciones = contratacionesResult.rows.map(c => ({
            id: c.id,
            fecha: c.fecha,
            hora: c.hora,
            mascota: c.pet_name,
            mascotaId: c.pet_id,
            raza: c.breed || 'No especificada',
            cliente: c.owner_name,
            clienteId: c.owner_id,  // ✅ AGREGADO: ID del cliente
            email: c.owner_email,
            telefono: c.owner_phone || 'No registrado',
            estado: c.status,
            notas: c.notes || ''
        }));

        res.json({
            success: true,
            contrataciones: contrataciones,
            total: contrataciones.length,
            pendientes: contrataciones.filter(c => c.estado === 'pendiente').length,
            completadas: contrataciones.filter(c => c.estado === 'completada').length
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// ========== ✅ NUEVO ENDPOINT: ACTUALIZAR ESTADO DE CONTRATACIÓN (CUIDADOR) ==========
app.put('/api/cuidador/contrataciones/:id/estado', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;
        const cuidadorId = req.user.id;

        console.log(`📝 Actualizando estado de contratación ${id} a ${estado} para cuidador ${cuidadorId}`);

        // Verificar que la cita existe y pertenece al cuidador
        const checkResult = await pool.query(
            `SELECT a.*, p.name as pet_name, u.name as client_name
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             JOIN dogcare.users u ON a.user_id = u.id
             WHERE a.id = $1 AND a.veterinario_id = $2 AND a.service_type = 'cuidado'`,
            [id, cuidadorId]
        );

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Contratación no encontrada'
            });
        }

        const cita = checkResult.rows[0];
        const petName = cita.pet_name || 'tu mascota';
        const clientId = cita.user_id;

        // Validar estado permitido
        const estadosPermitidos = ['pendiente', 'confirmada', 'cancelada', 'completada'];
        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                success: false,
                error: 'Estado no válido'
            });
        }

        // Actualizar estado
        const result = await pool.query(
            `UPDATE dogcare.appointments 
             SET status = $1, updated_at = NOW()
             WHERE id = $2 AND veterinario_id = $3
             RETURNING *`,
            [estado, id, cuidadorId]
        );

        // Enviar notificación al cliente sobre el cambio de estado
        const { sendNotification } = await import('./services/notificationService.js');

        let mensaje = '';
        if (estado === 'confirmada') {
            mensaje = `✅ El cuidador ha confirmado la cita de cuidado para "${petName}"`;
        } else if (estado === 'cancelada') {
            mensaje = `❌ El cuidador ha cancelado la cita de cuidado para "${petName}"`;
        } else if (estado === 'completada') {
            mensaje = `✅ El servicio de cuidado para "${petName}" ha sido completado`;
        }

        if (mensaje) {
            await sendNotification(clientId, mensaje, 'cita_cuidado_estado');
            console.log(`📢 Notificación enviada al cliente ${clientId}`);
        }

        res.json({
            success: true,
            message: 'Estado actualizado exitosamente',
            contratacion: {
                id: result.rows[0].id,
                estado: result.rows[0].status,
                fecha_actualizacion: result.rows[0].updated_at
            }
        });
    } catch (error) {
        console.error('❌ Error actualizando estado:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Disponibilidad - GET
app.get('/api/cuidador/disponibilidad', verifyToken, async (req, res) => {
    console.log('🚀 OBTENER DISPONIBILIDAD');
    try {
        const cuidadorId = req.user.id;

        const result = await pool.query(
            `SELECT dias FROM dogcare.cuidador_disponibilidad WHERE cuidador_id = $1`,
            [cuidadorId]
        );

        res.json({
            success: true,
            disponibilidad: result.rows[0]?.dias || {
                lunes: [],
                martes: [],
                miercoles: [],
                jueves: [],
                viernes: [],
                sabado: [],
                domingo: []
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Disponibilidad - POST
app.post('/api/cuidador/disponibilidad', verifyToken, async (req, res) => {
    console.log('🚀 GUARDAR DISPONIBILIDAD');
    try {
        const cuidadorId = req.user.id;
        const { disponibilidad } = req.body;

        await pool.query(`
            CREATE TABLE IF NOT EXISTS dogcare.cuidador_disponibilidad (
                id SERIAL PRIMARY KEY,
                cuidador_id INTEGER REFERENCES dogcare.users(id) UNIQUE,
                dias JSONB,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `);

        const result = await pool.query(
            `INSERT INTO dogcare.cuidador_disponibilidad (cuidador_id, dias, updated_at)
             VALUES ($1, $2, NOW())
             ON CONFLICT (cuidador_id) 
             DO UPDATE SET dias = $2, updated_at = NOW()
             RETURNING *`,
            [cuidadorId, disponibilidad]
        );

        res.json({ success: true, message: 'Disponibilidad guardada', disponibilidad: result.rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Lista de Actividades
app.get('/api/cuidador/actividades', verifyToken, async (req, res) => {
    console.log('🚀 LISTA DE ACTIVIDADES');
    try {
        const cuidadorId = req.user.id;

        const actividadesResult = await pool.query(
            `SELECT 
                a.id,
                a.appointment_date,
                TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha,
                TO_CHAR(a.appointment_date, 'HH24:MI') as hora,
                a.status,
                a.notes,
                p.name as mascota_nombre,
                u.name as dueno_nombre
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             JOIN dogcare.users u ON a.user_id = u.id
             WHERE a.veterinario_id = $1 AND a.service_type = 'cuidado'
             ORDER BY a.appointment_date DESC`,
            [cuidadorId]
        );

        const actividades = actividadesResult.rows.map(act => ({
            id: act.id,
            fecha: act.fecha,
            hora: act.hora,
            mascota: act.mascota_nombre,
            dueno: act.dueno_nombre,
            estado: act.status,
            notas: act.notes || ''
        }));

        res.json({
            success: true,
            actividades: actividades,
            total: actividades.length,
            pendientes: actividades.filter(a => a.estado === 'pendiente').length,
            completadas: actividades.filter(a => a.estado === 'completada').length
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== ELIMINAR CITA PERMANENTEMENTE (solo para el dueño o admin) ==========
app.delete('/api/appointments/:id/permanent', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role;

        console.log(`🗑️ Eliminando cita ${id} permanentemente`);

        // Verificar que la cita existe
        const checkResult = await pool.query(
            `SELECT * FROM dogcare.appointments WHERE id = $1`,
            [id]
        );

        if (checkResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Cita no encontrada'
            });
        }

        const cita = checkResult.rows[0];

        // Verificar permisos: solo el dueño o admin pueden eliminar permanentemente
        if (userRole !== 'admin' && cita.user_id !== userId) {
            return res.status(403).json({
                success: false,
                error: 'No tienes permisos para eliminar esta cita'
            });
        }

        // Eliminar permanentemente de la base de datos
        const result = await pool.query(
            `DELETE FROM dogcare.appointments WHERE id = $1 RETURNING *`,
            [id]
        );

        console.log(`✅ Cita ${id} eliminada permanentemente`);

        res.json({
            success: true,
            message: 'Cita eliminada permanentemente',
            deletedAppointment: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error eliminando cita:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Detalle de una actividad específica
app.get('/api/cuidador/actividades/:id', verifyToken, async (req, res) => {
    console.log('🚀 DETALLE DE ACTIVIDAD');
    try {
        const { id } = req.params;
        const cuidadorId = req.user.id;

        const actividadResult = await pool.query(
            `SELECT 
                a.id,
                a.appointment_date,
                TO_CHAR(a.appointment_date, 'DD/MM/YYYY') as fecha,
                TO_CHAR(a.appointment_date, 'HH24:MI') as hora,
                a.status,
                a.notes,
                p.id as pet_id,
                p.name as mascota_nombre,
                p.breed as mascota_raza,
                p.age as mascota_edad,
                p.photo as mascota_foto,
                u.id as dueno_id,
                u.name as dueno_nombre,
                u.email as dueno_email,
                u.phone as dueno_telefono,
                u.address as dueno_direccion
             FROM dogcare.appointments a
             JOIN dogcare.pets p ON a.pet_id = p.id
             JOIN dogcare.users u ON a.user_id = u.id
             WHERE a.id = $1 AND a.veterinario_id = $2 AND a.service_type = 'cuidado'`,
            [id, cuidadorId]
        );

        if (actividadResult.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Actividad no encontrada' });
        }

        const actividad = actividadResult.rows[0];

        res.json({
            success: true,
            actividad: {
                id: actividad.id,
                fecha: actividad.fecha,
                hora: actividad.hora,
                estado: actividad.status,
                notas: actividad.notes || '',
                mascota: {
                    id: actividad.pet_id,
                    nombre: actividad.mascota_nombre,
                    raza: actividad.mascota_raza || 'No especificada',
                    edad: actividad.mascota_edad ? `${actividad.mascota_edad} años` : 'No especificada',
                    foto: actividad.mascota_foto || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&h=150&fit=crop'
                },
                dueno: {
                    id: actividad.dueno_id,
                    nombre: actividad.dueno_nombre,
                    email: actividad.dueno_email,
                    telefono: actividad.dueno_telefono || 'No registrado',
                    direccion: actividad.dueno_direccion || 'No registrada'
                }
            }
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Reseñas del cuidador
app.get('/api/cuidador/resenas', verifyToken, async (req, res) => {
    console.log('🚀 RESEÑAS');
    try {
        const cuidadorId = req.user.id;

        await pool.query(`
            CREATE TABLE IF NOT EXISTS dogcare.resenas (
                id SERIAL PRIMARY KEY,
                cuidador_id INTEGER REFERENCES dogcare.users(id),
                cliente_id INTEGER REFERENCES dogcare.users(id),
                appointment_id INTEGER REFERENCES dogcare.appointments(id),
                calificacion INTEGER CHECK (calificacion >= 1 AND calificacion <= 5),
                comentario TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);

        const resenasResult = await pool.query(
            `SELECT 
                r.id,
                r.calificacion,
                r.comentario,
                TO_CHAR(r.created_at, 'DD/MM/YYYY') as fecha,
                u.name as cliente_nombre
             FROM dogcare.resenas r
             JOIN dogcare.users u ON r.cliente_id = u.id
             WHERE r.cuidador_id = $1
             ORDER BY r.created_at DESC
             LIMIT 20`,
            [cuidadorId]
        );

        const promedioResult = await pool.query(
            `SELECT COALESCE(AVG(calificacion), 0) as promedio FROM dogcare.resenas WHERE cuidador_id = $1`,
            [cuidadorId]
        );

        res.json({
            success: true,
            resenas: resenasResult.rows,
            promedio: parseFloat(promedioResult.rows[0]?.promedio || 0),
            total: resenasResult.rows.length
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Registrar actividad
app.post('/api/cuidador/citas/:id/actividad', verifyToken, async (req, res) => {
    console.log('🚀 REGISTRAR ACTIVIDAD');
    try {
        const { id } = req.params;
        const cuidadorId = req.user.id;
        const { actividad, notas } = req.body;

        await pool.query(
            `UPDATE dogcare.appointments SET status = 'completada', notes = $1 WHERE id = $2 AND veterinario_id = $3`,
            [notas || actividad, id, cuidadorId]
        );

        res.json({ success: true, message: 'Actividad registrada exitosamente' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== ✅ NUEVAS RUTAS DE RESEÑAS PARA VETERINARIOS ==========

// Crear una reseña (cliente califica al veterinario)
app.post('/api/resenas', verifyToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const { appointment_id, veterinario_id, calificacion, comentario } = req.body;

        if (!appointment_id || !veterinario_id || !calificacion) {
            return res.status(400).json({ success: false, error: 'Faltan datos requeridos' });
        }

        if (calificacion < 1 || calificacion > 5) {
            return res.status(400).json({ success: false, error: 'La calificación debe ser entre 1 y 5' });
        }

        // Verificar que la cita existe y pertenece al cliente
        const citaCheck = await pool.query(
            `SELECT * FROM dogcare.appointments WHERE id = $1 AND user_id = $2 AND status = 'completada'`,
            [appointment_id, userId]
        );

        if (citaCheck.rows.length === 0) {
            return res.status(404).json({ success: false, error: 'Cita no encontrada o no está completada' });
        }

        // Verificar que no exista ya una reseña para esta cita
        const resenaExistente = await pool.query(
            `SELECT * FROM dogcare.resenas WHERE appointment_id = $1`,
            [appointment_id]
        );

        if (resenaExistente.rows.length > 0) {
            return res.status(400).json({ success: false, error: 'Ya calificaste esta cita' });
        }

        // Crear la tabla si no existe
        await pool.query(`
            CREATE TABLE IF NOT EXISTS dogcare.resenas (
                id SERIAL PRIMARY KEY,
                appointment_id INTEGER REFERENCES dogcare.appointments(id),
                cliente_id INTEGER REFERENCES dogcare.users(id),
                veterinario_id INTEGER REFERENCES dogcare.users(id),
                calificacion INTEGER CHECK (calificacion >= 1 AND calificacion <= 5),
                comentario TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);

        // Guardar reseña
        const result = await pool.query(
            `INSERT INTO dogcare.resenas (appointment_id, cliente_id, veterinario_id, calificacion, comentario, created_at)
             VALUES ($1, $2, $3, $4, $5, NOW())
             RETURNING *`,
            [appointment_id, userId, veterinario_id, calificacion, comentario || null]
        );

        console.log(`✅ Reseña creada para cita ${appointment_id} por usuario ${userId}`);

        res.json({
            success: true,
            message: 'Calificación guardada exitosamente',
            resena: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error creando reseña:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Obtener reseñas del veterinario (para mostrar en su perfil)
app.get('/api/resenas/veterinario/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT r.*, u.name as cliente_nombre, p.name as pet_name
             FROM dogcare.resenas r
             JOIN dogcare.users u ON r.cliente_id = u.id
             JOIN dogcare.appointments a ON r.appointment_id = a.id
             JOIN dogcare.pets p ON a.pet_id = p.id
             WHERE r.veterinario_id = $1
             ORDER BY r.created_at DESC
             LIMIT 50`,
            [id]
        );

        const promedioResult = await pool.query(
            `SELECT COALESCE(AVG(calificacion), 0) as promedio FROM dogcare.resenas WHERE veterinario_id = $1`,
            [id]
        );

        res.json({
            success: true,
            resenas: result.rows,
            promedio: parseFloat(promedioResult.rows[0]?.promedio || 0),
            total: result.rows.length
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Obtener reseñas del cliente (para saber qué citas ya calificó)
app.get('/api/resenas/mis-calificaciones', verifyToken, async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT appointment_id, calificacion, comentario, created_at
             FROM dogcare.resenas
             WHERE cliente_id = $1
             ORDER BY created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            resenas: result.rows
        });
    } catch (error) {
        console.error('❌ Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== ✅ NUEVA RUTA PÚBLICA: Obtener servicios de un cuidador ==========
app.get('/api/cuidadores/:id/servicios', async (req, res) => {
    console.log('📋 Obteniendo servicios del cuidador', req.params.id);
    try {
        const { id } = req.params;

        // Consultar servicios del cuidador
        const result = await pool.query(
            `SELECT 
                id, 
                titulo, 
                descripcion, 
                precio, 
                duracion, 
                categoria, 
                estado
             FROM dogcare.servicios_cuidador 
             WHERE cuidador_id = $1 AND estado = 'activo'
             ORDER BY id ASC`,
            [id]
        );

        console.log(`✅ Encontrados ${result.rows.length} servicios para cuidador ${id}`);

        // Si no hay servicios, devolver servicios por defecto
        if (result.rows.length === 0) {
            return res.json({
                success: true,
                servicios: [
                    { id: 1, tipo_servicio: 'paseo', titulo: 'Paseo de 30 min', descripcion: 'Paseo por el parque', duracion_minutos: '30 minutos', precio_por_hora: 25000, activo: true },
                    { id: 2, tipo_servicio: 'domicilio', titulo: 'Cuidado en casa', descripcion: 'Cuidado de tu mascota en tu domicilio', duracion_minutos: '4 horas', precio_por_hora: 45000, activo: true },
                    { id: 3, tipo_servicio: 'baño', titulo: 'Baño y estética', descripcion: 'Baño completo, corte de uñas y limpieza', duracion_minutos: '1 hora', precio_por_hora: 50000, activo: true },
                    { id: 4, tipo_servicio: 'entrenamiento', titulo: 'Adiestramiento básico', descripcion: 'Entrenamiento en obediencia básica', duracion_minutos: '1 hora', precio_por_hora: 60000, activo: true }
                ]
            });
        }

        // Mapear servicios al formato esperado por el frontend
        const serviciosFormateados = result.rows.map(servicio => ({
            id: servicio.id,
            tipo_servicio: servicio.categoria || 'paseo',
            titulo: servicio.titulo,
            descripcion: servicio.descripcion,
            duracion_minutos: servicio.duracion,
            precio_por_hora: servicio.precio,
            activo: servicio.estado === 'activo'
        }));

        res.json({
            success: true,
            servicios: serviciosFormateados
        });
    } catch (error) {
        console.error('❌ Error obteniendo servicios del cuidador:', error);
        res.status(500).json({
            success: false,
            error: error.message,
            servicios: [
                { id: 1, tipo_servicio: 'paseo', titulo: 'Paseo de 30 min', descripcion: 'Paseo por el parque', duracion_minutos: '30 minutos', precio_por_hora: 25000, activo: true },
                { id: 2, tipo_servicio: 'domicilio', titulo: 'Cuidado en casa', descripcion: 'Cuidado de tu mascota en tu domicilio', duracion_minutos: '4 horas', precio_por_hora: 45000, activo: true },
                { id: 3, tipo_servicio: 'baño', titulo: 'Baño y estética', descripcion: 'Baño completo, corte de uñas y limpieza', duracion_minutos: '1 hora', precio_por_hora: 50000, activo: true }
            ]
        });
    }
});

// ========== EXPORTAR FINANZAS (Admin) ==========
app.get('/api/exportar-finanzas', verifyToken, async (req, res) => {
    try {
        // Verificar que sea admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'No autorizado' });
        }

        const { formato, fecha_inicio, fecha_fin, incluir_ingresos, incluir_comisiones, incluir_transacciones, incluir_desglose_roles } = req.query;

        console.log('📊 Exportando finanzas:', { formato, fecha_inicio, fecha_fin });

        // Datos de ejemplo para pruebas (hasta que tengas datos reales)
        const datosReporte = {
            ingresos: 1250000,
            comisiones: 125000,
            transacciones: { total: 45, monto: 1250000 },
            desgloseRoles: [
                { role: 'cliente', cantidad: 150 },
                { role: 'veterinario', cantidad: 8 },
                { role: 'cuidador', cantidad: 6 },
                { role: 'admin', cantidad: 2 }
            ],
            fechaGeneracion: new Date().toLocaleString(),
            filtros: { fecha_inicio, fecha_fin }
        };

        if (formato === 'excel') {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Reporte Financiero');

            // Título
            worksheet.getCell('A1').value = 'REPORTE FINANCIERO DOGCARE';
            worksheet.getCell('A1').font = { bold: true, size: 16 };
            worksheet.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEC5B13' } };

            worksheet.addRow([`Generado: ${datosReporte.fechaGeneracion}`]);
            worksheet.addRow([]);

            if (incluir_ingresos === 'true') {
                worksheet.addRow(['INGRESOS']);
                worksheet.addRow(['Total Ingresos', `$${datosReporte.ingresos.toLocaleString()}`]);
                worksheet.addRow([]);
            }
            if (incluir_comisiones === 'true') {
                worksheet.addRow(['COMISIONES']);
                worksheet.addRow(['Total Comisiones', `$${datosReporte.comisiones.toLocaleString()}`]);
                worksheet.addRow([]);
            }
            if (incluir_transacciones === 'true') {
                worksheet.addRow(['TRANSACCIONES']);
                worksheet.addRow(['Total Transacciones', datosReporte.transacciones.total]);
                worksheet.addRow(['Monto Total', `$${datosReporte.transacciones.monto.toLocaleString()}`]);
                worksheet.addRow([]);
            }
            if (incluir_desglose_roles === 'true') {
                worksheet.addRow(['DESGLOSE POR ROL']);
                worksheet.addRow(['Rol', 'Cantidad']);
                datosReporte.desgloseRoles.forEach(rol => {
                    worksheet.addRow([rol.role, rol.cantidad]);
                });
            }

            worksheet.columns.forEach(column => {
                column.width = 25;
            });

            const buffer = await workbook.xlsx.writeBuffer();
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename=reporte_financiero.xlsx');
            res.send(buffer);

        } else if (formato === 'pdf') {
            const doc = new PDFDocument();
            const buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfBuffer = Buffer.concat(buffers);
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', 'attachment; filename=reporte_financiero.pdf');
                res.send(pdfBuffer);
            });

            doc.fontSize(20).text('Reporte Financiero DogCare', { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Generado: ${datosReporte.fechaGeneracion}`);
            doc.moveDown();

            if (incluir_ingresos === 'true') {
                doc.fontSize(14).text('Ingresos Totales:');
                doc.fontSize(12).text(`$${datosReporte.ingresos.toLocaleString()}`);
                doc.moveDown();
            }
            if (incluir_comisiones === 'true') {
                doc.fontSize(14).text('Comisiones:');
                doc.fontSize(12).text(`$${datosReporte.comisiones.toLocaleString()}`);
                doc.moveDown();
            }
            if (incluir_transacciones === 'true') {
                doc.fontSize(14).text('Transacciones:');
                doc.fontSize(12).text(`Total: ${datosReporte.transacciones.total}`);
                doc.text(`Monto: $${datosReporte.transacciones.monto.toLocaleString()}`);
                doc.moveDown();
            }
            if (incluir_desglose_roles === 'true') {
                doc.fontSize(14).text('Desglose por Rol:');
                datosReporte.desgloseRoles.forEach(rol => {
                    doc.fontSize(12).text(`${rol.role}: ${rol.cantidad} usuarios`);
                });
            }
            doc.end();

        } else if (formato === 'csv') {
            let csvContent = 'Reporte Financiero DogCare\n';
            csvContent += `Generado,${datosReporte.fechaGeneracion}\n\n`;
            if (incluir_ingresos === 'true') csvContent += `Ingresos Totales,$${datosReporte.ingresos.toLocaleString()}\n`;
            if (incluir_comisiones === 'true') csvContent += `Comisiones,$${datosReporte.comisiones.toLocaleString()}\n`;
            if (incluir_transacciones === 'true') {
                csvContent += `Transacciones Totales,${datosReporte.transacciones.total}\n`;
                csvContent += `Monto Transacciones,$${datosReporte.transacciones.monto.toLocaleString()}\n`;
            }
            if (incluir_desglose_roles === 'true') {
                csvContent += `\nDesglose por Rol\nRol,Cantidad\n`;
                datosReporte.desgloseRoles.forEach(rol => csvContent += `${rol.role},${rol.cantidad}\n`);
            }
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename=reporte_financiero.csv');
            res.send(csvContent);
        } else {
            res.status(400).json({ success: false, error: 'Formato no soportado' });
        }
    } catch (error) {
        console.error('❌ Error exportando finanzas:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ========== RUTAS ==========
app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reports', reportRoutes);

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
    console.error('❌ Error:', err.message);

    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            success: false,
            error: 'La imagen es demasiado grande. El tamaño máximo es 50MB.'
        });
    }

    res.status(500).json({ success: false, error: 'Error interno del servidor' });
});

httpServer.listen(PORT, () => {
    console.log(`\n🚀 Backend corriendo en http://localhost:${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🐾 Pets API: http://localhost:${PORT}/api/pets`);
    console.log(`📅 Appointments API: http://localhost:${PORT}/api/appointments`);
    console.log(`🛍️ Products API: http://localhost:${PORT}/api/products`);
    console.log(`📦 Orders API: http://localhost:${PORT}/api/orders`);
    console.log(`📊 Dashboard API: http://localhost:${PORT}/api/dashboard`);
    console.log(`🔔 Notifications API: http://localhost:${PORT}/api/notifications`);
    console.log(`👥 Users API: http://localhost:${PORT}/api/users`);
    console.log(`📄 Reports API: http://localhost:${PORT}/api/reports`);
    console.log(`💰 Exportar Finanzas: http://localhost:${PORT}/api/exportar-finanzas`);
    console.log(`🖼️ Avatar API: http://localhost:${PORT}/api/users/avatar`);
    console.log(`👤 Perfil API: http://localhost:${PORT}/api/users/perfil`);
    console.log(`⭐ Reseñas API: http://localhost:${PORT}/api/resenas`);
    console.log(`📋 Historial mascota API: http://localhost:${PORT}/api/mascota/:id/historial`);
    console.log(`🔌 Socket.IO corriendo para notificaciones en tiempo real`);
    console.log(`💬 CHAT EN TIEMPO REAL con PERSISTENCIA activado!`);
});