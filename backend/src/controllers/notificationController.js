import { listNotifications } from "../services/notificationService.js";

export const getNotificationsController = async (req, res) => {
    try {
        const data = await listNotifications(req.user);
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};