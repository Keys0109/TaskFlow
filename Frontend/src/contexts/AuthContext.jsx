/**
 * Authentication Context for managing user state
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
        await api.login(email, password);
        const userData = await api.getMe();
        setUser(userData);
    };

    const register = async (email, password, name) => {
        await api.register(email, password, name);
        const userData = await api.getMe();
        setUser(userData);
    };

    const logout = () => {
        api.logout();
        setUser(null);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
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
