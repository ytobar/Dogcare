import { getDashboardData } from "../services/dashboardService.js";

export const dashboardController = async (req, res) => {
    try {
        const data = await getDashboardData();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};