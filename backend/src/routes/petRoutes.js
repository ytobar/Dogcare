import express from "express";
import {
    createPetController,
    getPetsController,
} from "../controllers/petController.js";

import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, createPetController);
router.get("/", verifyToken, getPetsController);

export default router;