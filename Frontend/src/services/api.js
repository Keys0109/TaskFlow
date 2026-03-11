/**
 * API service for communicating with the NestJS Task Manager backend.
 *
 * Backend wraps all successful responses in:
 *   { success: true, data: <payload>, timestamp: "..." }
 *
 * Error responses follow:
 *   { success: false, statusCode, message, path, timestamp }
 */

const API_BASE_URL = '/api';

class ApiService {
    constructor() {
        this.baseUrl = API_BASE_URL;
    }

    // ─── Token helpers ──────────────────────────────────────────────

    getToken() {
        return localStorage.getItem('token');
    }

    setToken(token) {
        localStorage.setItem('token', token);
    }

    removeToken() {
        localStorage.removeItem('token');
    }

    // ─── Core request method ────────────────────────────────────────

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const token = this.getToken();

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, {
            ...options,
            headers,
        });

        // 401 — force logout
        if (response.status === 401) {
            this.removeToken();
            window.location.href = '/login';
            throw new Error('Unauthorized');
        }

        // 204 — no content (delete)
        if (response.status === 204) {
            return null;
        }

        const body = await response.json().catch(() => ({}));

        if (!response.ok) {
            // Backend error format: { success: false, message: "..." }
            const msg = Array.isArray(body.message)
                ? body.message.join(', ')
                : body.message || 'An error occurred';
            throw new Error(msg);
        }

        // Unwrap the { success, data } envelope
        return body.data !== undefined ? body.data : body;
    }

    // ─── Auth ───────────────────────────────────────────────────────

    /**
     * Register a new user. Backend returns user object only (no token),
     * so the caller must login separately after registration.
     */
    async register(name, email, password) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password }),
        });
    }

    /**
     * Login. Backend returns { accessToken, user }.
     */
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        this.setToken(data.accessToken);
        return data;
    }

    async getMe() {
        return this.request('/auth/me');
    }

    logout() {
        this.removeToken();
    }

    // ─── Tasks ──────────────────────────────────────────────────────

    async getTasks() {
        return this.request('/tasks');
    }

    async getTask(id) {
        return this.request(`/tasks/${id}`);
    }

    async createTask(task) {
        return this.request('/tasks', {
            method: 'POST',
            body: JSON.stringify(task),
        });
    }

    async updateTask(id, task) {
        return this.request(`/tasks/${id}`, {
            method: 'PUT',
            body: JSON.stringify(task),
        });
    }

    async deleteTask(id) {
        return this.request(`/tasks/${id}`, {
            method: 'DELETE',
        });
    }

    // ─── Users ──────────────────────────────────────────────────────

    async getProfile() {
        return this.request('/users/profile');
    }

    async updateProfile(data) {
        return this.request('/users/profile', {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }
}

export const api = new ApiService();
export default api;
