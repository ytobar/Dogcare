// src/services/productService.js
import {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    updateStock,
    restoreStock  // ← AGREGAR esta importación
} from '../models/productModel.js';

export const addProduct = async (productData, user) => {
    // Solo admin puede crear productos
    if (user.role !== 'admin') {
        throw new Error('No tienes permisos para crear productos');
    }

    const { name, price, stock } = productData;

    if (!name || !price) {
        throw new Error('Nombre y precio son requeridos');
    }

    if (price <= 0) {
        throw new Error('El precio debe ser mayor a 0');
    }

    // ← AGREGAR: Si no hay imagen, usar una por defecto
    if (!productData.image_url) {
        productData.image_url = 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=300&h=300&fit=crop';
    }

    const product = await createProduct(productData);
    return product;
};

export const listProducts = async () => {
    const products = await getAllProducts();
    return products;
};

export const getProductByIdService = async (id) => {
    const product = await getProductById(id);

    if (!product) {
        throw new Error('Producto no encontrado');
    }

    return product;
};

export const updateProductService = async (id, productData, user) => {
    if (user.role !== 'admin') {
        throw new Error('No tienes permisos para actualizar productos');
    }

    const product = await updateProduct(id, productData);

    if (!product) {
        throw new Error('Producto no encontrado');
    }

    return product;
};

export const deleteProductService = async (id, user) => {
    if (user.role !== 'admin') {
        throw new Error('No tienes permisos para eliminar productos');
    }

    const product = await deleteProduct(id);

    if (!product) {
        throw new Error('Producto no encontrado');
    }

    return product;
};

export const checkStock = async (id, quantity) => {
    const product = await getProductById(id);

    if (!product) {
        throw new Error('Producto no encontrado');
    }

    if (product.stock < quantity) {
        throw new Error(`Stock insuficiente. Disponible: ${product.stock}`);
    }

    return product;
};

export const deductStock = async (id, quantity) => {
    const product = await updateStock(id, quantity);

    if (!product) {
        throw new Error('No se pudo actualizar el stock');
    }

    return product;
};

// ============ NUEVA FUNCIÓN AGREGADA ============
export const restoreProductStock = async (productId, quantity) => {
    const product = await restoreStock(productId, quantity);

    if (!product) {
        throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    return product;
};