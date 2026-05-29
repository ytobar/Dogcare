// src/routes/productRoutes.js
import express from 'express';
import { verifyToken, authorizeRoles } from '../controllers/authController.js';
import {
    createProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct
} from '../controllers/productController.js';

const router = express.Router();

// Rutas públicas (cualquiera puede ver productos)
router.get('/', getProducts);
router.get('/:id', getProduct);

// Rutas protegidas (solo admin)
router.post('/', verifyToken, authorizeRoles('admin'), createProduct);
router.put('/:id', verifyToken, authorizeRoles('admin'), updateProduct);
router.delete('/:id', verifyToken, authorizeRoles('admin'), deleteProduct);

export default router;