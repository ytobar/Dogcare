import express from "express";
import { getNotificationsController } from "../controllers/notificationController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", verifyToken, getNotificationsController);

export default router;