import { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

const Register = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("cliente");
    const navigate = useNavigate();

    const handleRegister = async () => {
        try {
            await api.post("/auth/register", { name, email, password, role });
            alert("Registro exitoso!");
            navigate("/");
        } catch (error) {
            alert(error.response?.data?.error || "Error al registrar");
        }
    };

    return (
        <div className="container mt-5">
            <h2>Registro</h2>
            <input
                className="form-control mb-2"
                placeholder="Nombre"
                onChange={(e) => setName(e.target.value)}
            />
            <input
                className="form-control mb-2"
                placeholder="Email"
                onChange={(e) => setEmail(e.target.value)}
            />
            <input
                type="password"
                className="form-control mb-2"
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
            />
            <select className="form-select mb-2" onChange={(e) => setRole(e.target.value)}>
                <option value="cliente">Cliente</option>
                <option value="veterinario">Veterinario</option>
                <option value="cuidador">Cuidador</option>
                <option value="admin">Admin</option>
            </select>
            <button className="btn btn-success" onClick={handleRegister}>Registrarse</button>
        </div>
    );
};

export default Register;