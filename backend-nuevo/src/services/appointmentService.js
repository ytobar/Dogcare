// src/services/appointmentService.js
import {
    createAppointment,
    getAppointmentsByUser,
    getAppointmentById,
    updateAppointmentStatus,
    getAllAppointments,
    getAppointmentsByVeterinarian
} from '../models/appointmentModel.js';
import pool from '../config/db.js';

export const scheduleAppointment = async (appointmentData, user) => {
    if (!user || !user.id) {
        throw new Error('Usuario no autenticado');
    }

    const { pet_id, appointment_date, service_type, veterinario_id, notes } = appointmentData;

    if (!pet_id || !appointment_date) {
        throw new Error('Faltan datos: pet_id y appointment_date son requeridos');
    }

    let vetId = veterinario_id;

    // Si es cita veterinaria y NO se especificó veterinario, asignar uno automáticamente
    if (service_type === 'veterinaria' && !vetId) {
        console.log('⚠️ No se especificó veterinario, asignando automáticamente...');

        // Buscar un veterinario disponible
        const result = await pool.query(
            `SELECT id FROM dogcare.users 
             WHERE role = 'veterinario' 
             ORDER BY id LIMIT 1`
        );

        if (result.rows.length === 0) {
            throw new Error('No hay veterinarios disponibles en este momento');
        }

        vetId = result.rows[0].id;
        console.log('✅ Veterinario asignado automáticamente:', vetId);
    } else if (service_type === 'veterinaria' && vetId) {
        console.log('✅ Veterinario especificado por el cliente:', vetId);
    }

    // Crear los datos para la cita (NO sobrescribir veterinario_id si viene del frontend)
    const appointmentDataForCreate = {
        pet_id,
        service_type,
        appointment_date,
        notes: notes || null,
        veterinario_id: vetId  // Usar el vetId que puede venir del frontend o ser asignado
    };

    console.log('📝 Datos para crear cita:', appointmentDataForCreate);

    const appointment = await createAppointment(appointmentDataForCreate, user.id);
    return appointment;
};

// El resto de las funciones se mantienen igual...
export const listAppointments = async (user) => {
    if (!user || !user.id) {
        throw new Error('Usuario no autenticado');
    }

    let appointments;

    if (user.role === 'admin') {
        appointments = await getAllAppointments();
    } else if (user.role === 'veterinario') {
        appointments = await getAppointmentsByVeterinarian(user.id);
    } else {
        appointments = await getAppointmentsByUser(user.id);
    }

    return appointments;
};

export const getAppointmentByIdService = async (appointmentId, user) => {
    let appointment;

    if (user.role === 'admin') {
        appointment = await getAppointmentById(appointmentId);
    } else if (user.role === 'veterinario') {
        appointment = await getAppointmentById(appointmentId, null, user.id);
    } else {
        appointment = await getAppointmentById(appointmentId, user.id);
    }

    if (!appointment) {
        throw new Error('Cita no encontrada');
    }

    return appointment;
};

export const updateAppointmentStatusService = async (appointmentId, status, user) => {
    const validStatuses = ['pendiente', 'confirmada', 'completada', 'cancelada'];
    if (!validStatuses.includes(status)) {
        throw new Error('Estado no válido');
    }

    let appointment;

    if (user.role === 'admin') {
        appointment = await updateAppointmentStatus(appointmentId, status);
    } else if (user.role === 'veterinario') {
        const existing = await getAppointmentById(appointmentId, null, user.id);
        if (existing && existing.service_type === 'veterinaria') {
            appointment = await updateAppointmentStatus(appointmentId, status);
        } else {
            throw new Error('No tienes permiso para actualizar esta cita');
        }
    } else {
        if (status === 'cancelada') {
            appointment = await updateAppointmentStatus(appointmentId, status, user.id);
        } else {
            throw new Error('Los clientes solo pueden cancelar citas');
        }
    }

    if (!appointment) {
        throw new Error('Cita no encontrada o no tienes permiso');
    }

    return appointment;
};

export const cancelAppointment = async (appointmentId, user) => {
    return await updateAppointmentStatusService(appointmentId, 'cancelada', user);
};