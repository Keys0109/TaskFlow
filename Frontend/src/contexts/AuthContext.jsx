/**
 * Authentication Context — manages user state across the app.
 *
 * Register flow: register → login (backend register doesn't return a token)
 * Login flow:    login → getMe
 */
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const userData = await api.getMe();
                setUser(userData);
            } catch (error) {
                console.error('Auth check failed:', error);
                api.removeToken();
            }
        }
        setLoading(false);
    };

    const login = async (email, password) => {
        const data = await api.login(email, password);
        // api.login already stores the token
        setUser(data.user);
    };

    const register = async (name, email, password) => {
        // Register creates the user but does NOT return a token
        await api.register(name, email, password);
        // Auto-login after successful registration
        await login(email, password);
    };

    const logout = () => {
        api.logout();
        setUser(null);
    };

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!user,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
