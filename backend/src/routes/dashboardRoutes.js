import express from "express";
import { dashboardController } from "../controllers/dashboardController.js";
import { verifyToken, authorizeRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

// 🔒 Solo admin
router.get("/", verifyToken, authorizeRoles("admin"), dashboardController);

export default router;