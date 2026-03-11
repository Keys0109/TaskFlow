/**
 * API service for communicating with the backend
 */

const API_BASE_URL = 'http://localhost:8000/api';

class ApiService {
    constructor() {
        this.baseUrl = API_BASE_URL;
    }

    getToken() {
        return localStorage.getItem('token');
    }

    setToken(token) {
        localStorage.setItem('token', token);
    }

    removeToken() {
        localStorage.removeItem('token');
    }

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

        if (response.status === 401) {
            this.removeToken();
            window.location.href = '/login';
            throw new Error('Unauthorized');
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
            throw new Error(error.detail || 'An error occurred');
        }

        if (response.status === 204) {
            return null;
        }

        return response.json();
    }

    // Auth endpoints
    async register(email, password, name) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, name }),
        });
        this.setToken(data.access_token);
        return data;
    }

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        this.setToken(data.access_token);
        return data;
    }

    async getMe() {
        return this.request('/auth/me');
    }

    logout() {
        this.removeToken();
    }

    // Habit endpoints
    async getHabits() {
        return this.request('/habits');
    }

    async createHabit(habit) {
        return this.request('/habits/', {
            method: 'POST',
            body: JSON.stringify(habit),
        });
    }

    async updateHabit(id, habit) {
        return this.request(`/habits/${id}`, {
            method: 'PUT',
            body: JSON.stringify(habit),
        });
    }

    async deleteHabit(id) {
        return this.request(`/habits/${id}`, {
            method: 'DELETE',
        });
    }

    // Habit log endpoints
    async logHabit(habitId, data = {}) {
        return this.request(`/habits/${habitId}/log`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getHabitLogs(habitId, days = 30) {
        return this.request(`/habits/${habitId}/logs?days=${days}`);
    }

    // Review endpoints
    async generateReview() {
        return this.request('/reviews/generate', {
            method: 'POST',
            body: JSON.stringify({}),
        });
    }

    async getReviews(limit = 10) {
        return this.request(`/reviews?limit=${limit}`);
    }

    async getCurrentReview() {
        return this.request('/reviews/current');
    }
}

export const api = new ApiService();
export default api;
