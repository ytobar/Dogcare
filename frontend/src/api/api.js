import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000/api", // luego cambias por render
});

export default api;