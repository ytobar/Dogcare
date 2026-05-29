// src/controllers/petController.js
import { registerPet, listPets, getPetByIdService, updatePetService, deletePetService } from '../services/petService.js';
import { notifyPetCreated } from '../services/notificationService.js';

export const createPet = async (req, res) => {
    try {
        const pet = await registerPet(req.body, req.user);

        // ✅ NOTIFICACIÓN: Mascota creada
        await notifyPetCreated(req.user.id, pet.name);

        res.status(201).json({
            success: true,
            message: 'Mascota registrada exitosamente',
            pet
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getPets = async (req, res) => {
    try {
        const pets = await listPets(req.user);

        res.json({
            success: true,
            pets
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const getPet = async (req, res) => {
    try {
        const { id } = req.params;
        const pet = await getPetByIdService(id, req.user);

        res.json({
            success: true,
            pet
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            error: error.message
        });
    }
};

export const updatePet = async (req, res) => {
    try {
        const { id } = req.params;
        const pet = await updatePetService(id, req.body, req.user);

        res.json({
            success: true,
            message: 'Mascota actualizada exitosamente',
            pet
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};

export const deletePet = async (req, res) => {
    try {
        const { id } = req.params;
        await deletePetService(id, req.user);

        res.json({
            success: true,
            message: 'Mascota eliminada exitosamente'
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
};