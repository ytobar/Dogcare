import { useEffect, useState } from "react";
import api from "../api/api";

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");

        api.get("/notifications", {
            headers: { Authorization: `Bearer ${token}` },
        }).then(res => setNotifications(res.data));
    }, []);

    return (
        <div className="container mt-3">
            <h2>Notificaciones</h2>
            {notifications.length === 0 && <p>No hay notificaciones</p>}
            {notifications.map(n => (
                <div key={n.id} className="card p-2 mb-2">
                    <strong>{n.type}</strong>: {n.message} - {n.is_read ? "Leída" : "No leída"}
                </div>
            ))}
        </div>
    );
};

export default Notifications;