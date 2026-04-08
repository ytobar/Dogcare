import express from "express";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { verifyToken, authorizeRoles } from "./middlewares/authMiddleware.js";
import petRoutes from "./routes/petRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
const app = express();


app.use(express.json());

app.use("/api/dashboard", dashboardRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/pets", petRoutes);
app.use("/api/appointments", appointmentRoutes);
app.get("/api/private", verifyToken, (req, res) => {
    res.json({
        mensaje: "Ruta protegida 🔐",
        user: req.user,
    });
});
// Solo clientes
app.get(
    "/api/cliente",
    verifyToken,
    authorizeRoles("cliente"),
    (req, res) => {
        res.json({ mensaje: "Bienvenido cliente 🐶" });
    }
);

// Solo veterinarios
app.get(
    "/api/veterinario",
    verifyToken,
    authorizeRoles("veterinario"),
    (req, res) => {
        res.json({ mensaje: "Acceso veterinario 🩺" });
    }
);

// Solo admin
app.get(
    "/api/admin",
    verifyToken,
    authorizeRoles("admin"),
    (req, res) => {
        res.json({ mensaje: "Panel de administrador ⚙️" });
    }
);
app.get("/", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.send("Conexión exitosa 🚀 " + result.rows[0].now);
    } catch (error) {
        console.error(error);
        res.status(500).send("Error conectando a la BD ❌");
    }
});

app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});