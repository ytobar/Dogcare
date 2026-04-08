import {
    createOrder,
    createOrderItem,
    getProductById,
    updateStock,
} from "../models/orderModel.js";

export const makeOrder = async (items, user) => {
    let total = 0;

    // 🔍 Validar productos y calcular total
    for (const item of items) {
        const product = await getProductById(item.product_id);

        if (!product) {
            throw new Error("Producto no existe ❌");
        }

        if (product.stock < item.quantity) {
            throw new Error(`Stock insuficiente para ${product.name} ❌`);
        }

        total += product.price * item.quantity;
    }

    // 🧾 Crear orden
    const order = await createOrder(user.id, total);

    // 📦 Crear detalles + actualizar stock
    for (const item of items) {
        const product = await getProductById(item.product_id);

        await createOrderItem(
            order.id,
            item.product_id,
            item.quantity,
            product.price
        );

        await updateStock(product.id, product.stock - item.quantity);
    }

    return order;
};