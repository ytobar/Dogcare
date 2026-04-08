import { useEffect, useState } from "react";
import api from "../api/api";

const Pets = () => {
    const [pets, setPets] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem("token");

        api.get("/pets", {
            headers: { Authorization: `Bearer ${token}` },
        }).then(res => setPets(res.data));
    }, []);

    return (
        <div className="container">
            <h2>Mascotas</h2>
            {pets.map(p => (
                <div key={p.id} className="card p-2 mb-2">
                    {p.name} - {p.breed}
                </div>
            ))}
        </div>
    );
};

export default Pets;