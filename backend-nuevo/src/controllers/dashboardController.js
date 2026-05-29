// src/controllers/dashboardController.js
import { getDashboardData, getAdminFullDashboard } from '../services/dashboardService.js';

export const getDashboard = async (req, res) => {
    try {
        const dashboardData = await getDashboardData(req.user);

        res.json({
            success: true,
            dashboard: dashboardData
        });
    } catch (error) {
        console.error('❌ Error en dashboard:', error.message);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getAdminDashboard = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'No tienes permisos para acceder a este dashboard'
            });
        }

        const dashboardData = await getAdminFullDashboard();

        res.json({
            success: true,
            dashboard: dashboardData
        });
    } catch (error) {
        console.error('❌ Error en dashboard admin:', error.message);
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};