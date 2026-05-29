// src/routes/petRoutes.js
import express from 'express';
import { verifyToken } from '../controllers/authController.js';
import { createPet, getPets, getPet, updatePet, deletePet } from '../controllers/petController.js';

const router = express.Router();

// Todas las rutas de mascotas requieren autenticación
router.use(verifyToken);

router.post('/', createPet);
router.get('/', getPets);
router.get('/:id', getPet);
router.put('/:id', updatePet);
router.delete('/:id', deletePet);

export default router;
