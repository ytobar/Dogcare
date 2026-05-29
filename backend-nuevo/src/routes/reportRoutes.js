// src/routes/reportRoutes.js
import express from 'express';
import { verifyToken } from '../controllers/authController.js';
import { generatePDF, generateExcel } from '../controllers/reportController.js';

const router = express.Router();

router.use(verifyToken);

router.post('/pdf', generatePDF);
router.post('/excel', generateExcel);

export default router;