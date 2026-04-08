import { useEffect, useState } from "react";
import api from "../api/api";

const Dashboard = () => {
    const [data, setData] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");

        api.get("/dashboard", {
            headers: { Authorization: `Bearer ${token}` },
        }).then(res => setData(res.data));
    }, []);

    return (
        <div className="container">
            <h2>Dashboard</h2>
            {data && (
                <>
                    <p>Usuarios: {data.stats.users}</p>
                    <p>Mascotas: {data.stats.pets}</p>
                </>
            )}
        </div>
    );
};

export default Dashboard;