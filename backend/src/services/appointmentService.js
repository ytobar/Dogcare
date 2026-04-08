import {
    createAppointment,
    getAppointmentsByUser,
    checkDuplicateAppointment,
} from "../models/appointmentModel.js";

export const scheduleAppointment = async (data, user) => {
    const { pet_id, service_type, appointment_date } = data;

    if (!pet_id || !appointment_date) {
        throw new Error("Datos incompletos ❌");
    }

    const exists = await checkDuplicateAppointment(pet_id, appointment_date);

    if (exists) {
        throw new Error("Ya existe una cita en esa fecha ❌");
    }

    return await createAppointment(
        pet_id,
        user.id,
        service_type,
        appointment_date
    );
};

export const listAppointments = async (user) => {
    return await getAppointmentsByUser(user.id);
};