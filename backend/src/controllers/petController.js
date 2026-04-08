import { registerPet, listPets } from "../services/petService.js";

export const createPetController = async (req, res) => {
    try {
        const pet = await registerPet(req.body, req.user);
        res.json(pet);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const getPetsController = async (req, res) => {
    try {
        const pets = await listPets(req.user);
        res.json(pets);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};