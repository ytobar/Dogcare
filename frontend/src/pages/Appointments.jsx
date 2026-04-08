import { useEffect, useState } from "react";
import api from "../api/api";

const Appointments = () => {
    const [data, setData] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");

        api.get("/appointments", {
            headers: { Authorization: `Bearer ${token}` },
        }).then(res => setData(res.data));
    }, []);

    return (
        <div className="container">
            <h2>Citas</h2>
            {data.map(a => (
                <div key={a.id}>{a.service_type} - {a.appointment_date}</div>
            ))}
        </div>
    );
};

export default Appointments;