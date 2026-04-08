import express from "express";
import {
    createAppointmentController,
    getAppointmentsController,
} from "../controllers/appointmentController.js";

import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, createAppointmentController);
router.get("/", verifyToken, getAppointmentsController);

export default router;