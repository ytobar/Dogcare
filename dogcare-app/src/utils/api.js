// frontend/src/utils/api.js
const API_URL = 'http://localhost:3001/api';

// ============ HELPERS DE TOKEN ============
const getToken = () => localStorage.getItem('token');
const setToken = (token) => localStorage.setItem('token', token);
const removeToken = () => localStorage.removeItem('token');

// ============ MANEJO DE RESPUESTAS ============
const handleResponse = async (response) => {
    let data;

    try {
        data = await response.json();
    } catch (e) {
        data = { success: false, error: 'Error al procesar la respuesta del servidor' };
    }

    if (!response.ok) {
        // Si el token expiró (401), redirigir al login
        if (response.status === 401) {
            removeToken();
            localStorage.removeItem('dogcare_user');
            localStorage.removeItem('dogcare_user_role');
            localStorage.removeItem('dogcare_current_user_email');
            window.location.href = '/login';
            throw new Error('Sesión expirada. Por favor inicia sesión nuevamente.');
        }

        throw new Error(data.error || data.message || `Error ${response.status}: ${response.statusText}`);
    }

    return data;
};

// ============ CLIENTE API ============
const api = {
    // GET request
    async get(endpoint, requiresAuth = true) {
        const headers = {};

        if (requiresAuth) {
            const token = getToken();
            if (!token) {
                throw new Error('No hay token de autenticación');
            }
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, { headers });
        return handleResponse(response);
    },

    // POST request
    async post(endpoint, data, requiresAuth = true) {
        const headers = {
            'Content-Type': 'application/json',
        };

        if (requiresAuth) {
            const token = getToken();
            if (!token) {
                throw new Error('No hay token de autenticación');
            }
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers,
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    // PUT request
    async put(endpoint, data, requiresAuth = true) {
        const headers = {
            'Content-Type': 'application/json',
        };

        if (requiresAuth) {
            const token = getToken();
            if (!token) {
                throw new Error('No hay token de autenticación');
            }
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    // DELETE request
    async delete(endpoint, requiresAuth = true) {
        const headers = {};

        if (requiresAuth) {
            const token = getToken();
            if (!token) {
                throw new Error('No hay token de autenticación');
            }
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'DELETE',
            headers
        });
        return handleResponse(response);
    },

    // ============ MÉTODOS ESPECIALES ============

    // Login (no requiere token)
    async login(email, password) {
        try {
            console.log('🔐 Login intentado:', email);

            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await handleResponse(response);

            console.log('📡 Respuesta login:', data);

            if (data.success && data.token) {
                setToken(data.token);
                localStorage.setItem('dogcare_user', JSON.stringify(data.user));
                localStorage.setItem('dogcare_user_role', data.user.rol || data.user.role);
                localStorage.setItem('dogcare_current_user_email', data.user.email);
                console.log('✅ Login exitoso, rol:', data.user.role);

                // ✅ Sincronizar perfil completo después del login
                await this.syncPerfil();
            } else {
                console.error('❌ Login fallido:', data.error);
            }

            return data;
        } catch (error) {
            console.error('❌ Error en login:', error);
            throw error;
        }
    },

    // Registro (no requiere token)
    async register(userData) {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        const data = await handleResponse(response);

        if (data.success && data.token) {
            setToken(data.token);
            localStorage.setItem('dogcare_user', JSON.stringify(data.user));
            localStorage.setItem('dogcare_user_role', data.user.rol || data.user.role);
            localStorage.setItem('dogcare_current_user_email', data.user.email);

            // ✅ Sincronizar perfil completo después del registro
            await this.syncPerfil();
        }

        return data;
    },

    // Logout
    logout() {
        removeToken();
        localStorage.removeItem('dogcare_user');
        localStorage.removeItem('dogcare_user_role');
        localStorage.removeItem('dogcare_current_user_email');

        // ✅ Disparar evento de logout
        window.dispatchEvent(new CustomEvent('userLogout'));
    },

    // Obtener usuario actual
    getCurrentUser() {
        const user = localStorage.getItem('dogcare_user');
        return user ? JSON.parse(user) : null;
    },

    // Obtener rol del usuario actual
    getCurrentRole() {
        return localStorage.getItem('dogcare_user_role');
    },

    // Obtener token actual
    getToken,

    // Verificar si está autenticado
    isAuthenticated() {
        return !!getToken();
    },

    // ============ NUEVOS MÉTODOS PARA PERFIL Y AVATAR ============

    // Obtener perfil completo del usuario desde el backend
    async getPerfil() {
        return this.get('/users/perfil');
    },

    // Actualizar perfil del usuario (nombre, teléfono)
    async updatePerfil(userData) {
        const response = await this.put('/users/perfil', userData);
        if (response.success && response.user) {
            // Actualizar localStorage con los nuevos datos
            const currentUser = this.getCurrentUser();
            const updatedUser = { ...currentUser, ...response.user };
            localStorage.setItem('dogcare_user', JSON.stringify(updatedUser));

            // Disparar evento de actualización
            window.dispatchEvent(new CustomEvent('profileUpdated', { detail: updatedUser }));
        }
        return response;
    },

    // Actualizar avatar del usuario
    async updateAvatar(avatarUrl) {
        const response = await this.put('/users/avatar', { avatar: avatarUrl });
        if (response.success && response.user) {
            // Actualizar localStorage
            const currentUser = this.getCurrentUser();
            const updatedUser = { ...currentUser, avatar: response.user.avatar };
            localStorage.setItem('dogcare_user', JSON.stringify(updatedUser));

            // Disparar evento para actualizar el avatar en toda la app
            window.dispatchEvent(new CustomEvent('avatarUpdated', { detail: response.user.avatar }));
        }
        return response;
    },

    // Sincronizar perfil local con el backend
    async syncPerfil() {
        try {
            const response = await this.getPerfil();
            if (response.success && response.user) {
                const currentUser = this.getCurrentUser();
                const updatedUser = {
                    ...currentUser,
                    id: response.user.id,
                    name: response.user.name,
                    email: response.user.email,
                    phone: response.user.phone,
                    avatar: response.user.avatar || currentUser?.avatar || 'https://randomuser.me/api/portraits/men/32.jpg',
                    role: response.user.role,
                    created_at: response.user.created_at
                };
                localStorage.setItem('dogcare_user', JSON.stringify(updatedUser));
                console.log('🔄 Perfil sincronizado con el backend');

                // Disparar evento de sincronización
                window.dispatchEvent(new CustomEvent('profileSynced', { detail: updatedUser }));

                return updatedUser;
            }
            return null;
        } catch (error) {
            console.error('Error sincronizando perfil:', error);
            return null;
        }
    },

    // Forzar recarga del perfil desde el backend (útil después de login)
    async reloadProfile() {
        return await this.syncPerfil();
    }
};

// ============ CLIENTE ESPECÍFICO PARA VETERINARIO ============
export const vetApi = {
    async get(endpoint) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/users/veterinario${endpoint}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(response);
    },

    async post(endpoint, data) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/users/veterinario${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async put(endpoint, data) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/users/veterinario${endpoint}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async delete(endpoint) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/users/veterinario${endpoint}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(response);
    }
};

// ============ CLIENTE ESPECÍFICO PARA ADMIN ============
export const adminApi = {
    async get(endpoint) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/users${endpoint}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(response);
    },

    async post(endpoint, data) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/users${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async put(endpoint, data) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/users${endpoint}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async delete(endpoint) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/users${endpoint}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(response);
    }
};

// ============ CLIENTE ESPECÍFICO PARA CUIDADOR ============
export const cuidadorApi = {
    async get(endpoint) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/cuidador${endpoint}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(response);
    },

    async post(endpoint, data) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/cuidador${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async put(endpoint, data) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/cuidador${endpoint}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return handleResponse(response);
    },

    async delete(endpoint) {
        const token = getToken();
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        const response = await fetch(`${API_URL}/cuidador${endpoint}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        return handleResponse(response);
    }
};

export default api;