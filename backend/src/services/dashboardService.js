import { getStats, topProducts } from "../models/dashboardModel.js";

export const getDashboardData = async () => {
    const stats = await getStats();
    const products = await topProducts();

    return {
        stats,
        top_products: products,
    };
};