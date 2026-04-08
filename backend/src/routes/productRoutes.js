import express from "express";
import {
    getProductsController,
    createProductController,
} from "../controllers/productController.js";

import { verifyToken, authorizeRoles } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Público
router.get("/", getProductsController);

// Solo admin crea productos
router.post("/", verifyToken, authorizeRoles("admin"), createProductController);

export default router;