import { createPet, getPetsByUser } from "../models/petModel.js";

export const registerPet = async (data, user) => {
    const { name, breed, age, weight, photo } = data;

    if (!name || age < 0 || weight <= 0) {
        throw new Error("Datos inválidos ❌");
    }

    return await createPet(name, breed, age, weight, photo, user.id);
};

export const listPets = async (user) => {
    return await getPetsByUser(user.id);
};