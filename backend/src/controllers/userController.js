import { createUser } from "../models/userModel.js";

export const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        const user = await createUser(name, email, password, role);

        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al crear usuario" });
    }
};