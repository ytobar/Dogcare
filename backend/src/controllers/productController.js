import { listProducts, addProduct } from "../services/productService.js";

export const getProductsController = async (req, res) => {
    const data = await listProducts();
    res.json(data);
};

export const createProductController = async (req, res) => {
    try {
        const product = await addProduct(req.body);
        res.json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};