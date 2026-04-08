import { useState, useContext } from "react";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogin = async () => {
        const res = await api.post("/auth/login", { email, password });
        login(res.data);
        navigate("/dashboard");
    };

    return (
        <div className="container mt-5">
            <h2>Login</h2>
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
            <button className="btn btn-primary" onClick={handleLogin}>
                Ingresar
            </button>
        </div>
    );
};

export default Login;