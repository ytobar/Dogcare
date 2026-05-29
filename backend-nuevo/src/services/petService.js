// backend/src/services/petService.js
import { createPet, getPetsByOwner, getPetById, updatePet, deletePet } from '../models/petModel.js';

export const registerPet = async (petData, user) => {
    if (!user || !user.id) {
        throw new Error('Usuario no autenticado');
    }

    // Mapear los campos del frontend a los de la base de datos
    const formattedData = {
        name: petData.name,
        breed: petData.breed,
        age: petData.age,
        weight: petData.weight,
        photo: petData.photo,
        birth_date: petData.birth_date,
        color: petData.color,
        allergies: petData.alergias,  // ← frontend envía "alergias"
        neutered: petData.esterilizado === 'Sí' || petData.esterilizado === true,
        microchip: petData.microchip
    };

    const pet = await createPet(formattedData, user.id);
    return pet;
};

export const listPets = async (user) => {
    if (!user || !user.id) {
        throw new Error('Usuario no autenticado');
    }

    const pets = await getPetsByOwner(user.id);
    return pets;
};

export const getPetByIdService = async (petId, user) => {
    const pet = await getPetById(petId, user.id);

    if (!pet) {
        throw new Error('Mascota no encontrada');
    }

    return pet;
};

export const updatePetService = async (petId, petData, user) => {
    if (!user || !user.id) {
        throw new Error('Usuario no autenticado');
    }

    // Mapear los campos del frontend a los de la base de datos
    const formattedData = {
        name: petData.name,
        breed: petData.breed,
        age: petData.age,
        weight: petData.weight,
        photo: petData.photo,
        birth_date: petData.birth_date,
        color: petData.color,
        allergies: petData.alergias,  // ← frontend envía "alergias"
        neutered: petData.esterilizado === 'Sí' || petData.esterilizado === true,
        microchip: petData.microchip
    };

    console.log('📝 updatePetService - Datos formateados:', formattedData);

    const pet = await updatePet(petId, formattedData, user.id);

    if (!pet) {
        throw new Error('Mascota no encontrada o no tienes permisos');
    }

    return pet;
};

export const deletePetService = async (petId, user) => {
    const pet = await deletePet(petId, user.id);

    if (!pet) {
        throw new Error('Mascota no encontrada o no tienes permisos');
    }

    return pet;
};