import { useEffect, useState } from "react";
import api from "../api/api";

const Orders = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");

        api.get("/orders", {
            headers: { Authorization: `Bearer ${token}` },
        }).then(res => setOrders(res.data));
    }, []);

    return (
        <div className="container mt-3">
            <h2>Órdenes</h2>
            {orders.length === 0 && <p>No hay órdenes</p>}
            {orders.map(o => (
                <div key={o.id} className="card p-2 mb-2">
                    Orden #{o.id} - Usuario: {o.user_id} - Total: ${o.total}
                </div>
            ))}
        </div>
    );
};

export default Orders;