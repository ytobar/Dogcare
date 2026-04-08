import {
    scheduleAppointment,
    listAppointments,
} from "../services/appointmentService.js";

export const createAppointmentController = async (req, res) => {
    try {
        const appointment = await scheduleAppointment(req.body, req.user);
        res.json(appointment);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const getAppointmentsController = async (req, res) => {
    try {
        const data = await listAppointments(req.user);
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};