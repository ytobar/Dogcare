import { registerUser, loginUser } from "../services/authService.js";

export const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const user = await registerUser(name, email, password, role);
        res.json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const data = await loginUser(email, password);
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};