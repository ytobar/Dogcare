import { getProducts, createProduct } from "../models/productModel.js";

export const listProducts = async () => {
    return await getProducts();
};

export const addProduct = async (data) => {
    const { name, description, price, stock } = data;

    if (!name || price <= 0 || stock < 0) {
        throw new Error("Datos inválidos ❌");
    }

    return await createProduct(name, description, price, stock);
};