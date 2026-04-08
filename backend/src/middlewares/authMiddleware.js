import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
        return res.status(401).json({ error: "Token requerido ❌" });
    }

    const token = authHeader.split(" ")[1]; // Bearer TOKEN

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // 🔥 guardamos datos del usuario
        next();
    } catch (error) {
        return res.status(403).json({ error: "Token inválido ❌" });
    }
};


export const authorizeRoles = (...rolesPermitidos) => {
    return (req, res, next) => {
        const user = req.user;

        if (!user || !rolesPermitidos.includes(user.role)) {
            return res.status(403).json({
                error: "No tienes permisos para acceder ❌",
            });
        }

        next();
    };
};