// src/controllers/productController.js
import {
    addProduct,
    listProducts,
    getProductByIdService,
    updateProductService,
    deleteProductService
} from '../services/productService.js';
import { notifyProductCreated } from '../services/notificationService.js';
import pool from '../config/db.js';

export const createProduct = async (req, res) => {
    try {
        const product = await addProduct(req.body, req.user);

        // ✅ NOTIFICACIÓN: Producto creado (al admin que lo creó)
        await notifyProductCreated(req.user.id, product.name);

        // ✅ NOTIFICACIÓN: A todos los admins (opcional)
        const adminsResult = await pool.query(
            `SELECT id FROM dogcare.users WHERE role = 'admin' AND id != $1`,
            [req.user.id]
        );

        const { sendNotification } = await import('../services/notificationService.js');
        for (const admin of adminsResult.rows) {
            await sendNotification(
                admin.id,
                `🆕 Nuevo producto agregado: "${product.name}" por ${req.user.name || req.user.email}`,
                'producto_creado',
                { productId: product.id, productName: product.name, createdBy: req.user.id }
            );
        }

        res.status(201).json({
            success: true,
            message: 'Producto creado exitosamente',
            product
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getProducts = async (req, res) => {
    try {
        const products = await listProducts();

        res.json({
            success: true,
            products
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await getProductByIdService(id);

        res.json({
            success: true,
            product
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            error: error.message
        });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await updateProductService(id, req.body, req.user);

        // ✅ NOTIFICACIÓN: Producto actualizado (solo al admin que lo actualizó)
        const { sendNotification } = await import('../services/notificationService.js');
        await sendNotification(
            req.user.id,
            `✏️ Producto actualizado: "${product.name}"`,
            'producto_actualizado',
            { productId: product.id, productName: product.name }
        );

        res.json({
            success: true,
            message: 'Producto actualizado exitosamente',
            product
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await getProductByIdService(id);
        const productName = product?.name || 'Producto';

        await deleteProductService(id, req.user);

        // ✅ NOTIFICACIÓN: Producto eliminado
        const { sendNotification } = await import('../services/notificationService.js');
        await sendNotification(
            req.user.id,
            `🗑️ Producto eliminado: "${productName}"`,
            'producto_eliminado',
            { productId: id, productName }
        );

        res.json({
            success: true,
            message: 'Producto eliminado exitosamente'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};