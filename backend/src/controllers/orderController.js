import { makeOrder } from "../services/orderService.js";

export const createOrderController = async (req, res) => {
    try {
        const order = await makeOrder(req.body.items, req.user);
        res.json(order);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};