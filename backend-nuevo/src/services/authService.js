// src/services/authService.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createUser, findUserByEmail, updateLoginAttempts } from '../models/userModel.js';
import pool from '../config/db.js';

export const registerUser = async (name, email, password, role) => {
    // Verificar si el usuario ya existe
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
        throw new Error('El usuario ya existe con este email');
    }

    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const newUser = await createUser(name, email, hashedPassword, role || 'cliente');

    // Generar token
    const token = jwt.sign(
        { id: newUser.id, email: newUser.email, role: newUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '60d' }
    );

    return {
        token,
        user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            isVerified: newUser.is_verified
        }
    };
};

export const loginUser = async (email, password) => {
    // Buscar usuario
    const user = await findUserByEmail(email);

    if (!user) {
        throw new Error('Usuario no encontrado');
    }

    // Verificar intentos fallidos
    if (user.login_attempts >= 5) {
        throw new Error('Cuenta bloqueada temporalmente. Contacta al soporte.');
    }

    // Verificar contraseña
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        await updateLoginAttempts(email, user.login_attempts + 1);
        throw new Error('Contraseña incorrecta');
    }

    // Resetear intentos fallidos
    await updateLoginAttempts(email, 0);

    // Verificar si el email está verificado
    if (!user.is_verified) {
        throw new Error('Por favor verifica tu correo electrónico antes de iniciar sesión');
    }

    // Generar token
    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '60d' }
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isVerified: user.is_verified
        }
    };
};