// src/services/dashboardService.js
import {
    getClientStats,
    getVeterinarianStats,
    getCaregiverStats,
    getAdminStats,
    getRecentAppointments,
    getTopProducts,
    getMonthlySales,
    getAppointmentsByServiceType
} from '../models/dashboardModel.js';

export const getDashboardData = async (user) => {
    if (!user || !user.id) {
        throw new Error('Usuario no autenticado');
    }

    let dashboardData = {};

    switch (user.role) {
        case 'cliente':
            dashboardData = {
                stats: await getClientStats(user.id),
                recentAppointments: await getRecentAppointments(user.id, 5)
            };
            break;

        case 'veterinario':
            dashboardData = {
                stats: await getVeterinarianStats(),
                recentAppointments: await getRecentAppointments(null, 10),
                appointmentsByType: await getAppointmentsByServiceType()
            };
            break;

        case 'cuidador':
            dashboardData = {
                stats: await getCaregiverStats(),
                recentAppointments: await getRecentAppointments(null, 10),
                appointmentsByType: await getAppointmentsByServiceType()
            };
            break;

        case 'admin':
            dashboardData = {
                stats: await getAdminStats(),
                recentAppointments: await getRecentAppointments(null, 10),
                topProducts: await getTopProducts(5),
                monthlySales: await getMonthlySales(),
                appointmentsByType: await getAppointmentsByServiceType()
            };
            break;

        default:
            throw new Error('Rol no válido');
    }

    return dashboardData;
};

export const getAdminFullDashboard = async () => {
    return {
        stats: await getAdminStats(),
        recentAppointments: await getRecentAppointments(null, 10),
        topProducts: await getTopProducts(10),
        monthlySales: await getMonthlySales(),
        appointmentsByType: await getAppointmentsByServiceType()
    };
};