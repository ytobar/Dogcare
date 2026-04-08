import {
    createNotification,
    getUserNotifications,
} from "../models/notificationModel.js";

export const sendNotification = async (user_id, message, type) => {
    return await createNotification(user_id, message, type);
};

export const listNotifications = async (user) => {
    return await getUserNotifications(user.id);
};