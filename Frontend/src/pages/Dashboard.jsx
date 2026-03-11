/**
 * Dashboard Page - Main habit tracking view
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import HabitCard from '../components/HabitCard';
import HabitModal from '../components/HabitModal';
import './Dashboard.css';

function Dashboard() {
    const { user, logout } = useAuth();
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingHabit, setEditingHabit] = useState(null);

    useEffect(() => {
        loadHabits();
    }, []);

    const loadHabits = async () => {
        try {
            const data = await api.getHabits();
            setHabits(data);
        } catch (error) {
            console.error('Failed to load habits:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateHabit = async (habitData) => {
        try {
            const newHabit = await api.createHabit(habitData);
            setHabits([...habits, newHabit]);
            setShowModal(false);
        } catch (error) {
            console.error('Failed to create habit:', error);
        }
    };

    const handleUpdateHabit = async (id, habitData) => {
        try {
            const updated = await api.updateHabit(id, habitData);
            setHabits(habits.map(h => h._id === id ? { ...h, ...updated } : h));
            setEditingHabit(null);
            setShowModal(false);
        } catch (error) {
            console.error('Failed to update habit:', error);
        }
    };

    const handleDeleteHabit = async (id) => {
        if (!window.confirm('Are you sure you want to delete this habit?')) return;
        try {
            await api.deleteHabit(id);
            setHabits(habits.filter(h => h._id !== id));
        } catch (error) {
            console.error('Failed to delete habit:', error);
        }
    };

    const handleLogHabit = async (habitId) => {
        try {
            await api.logHabit(habitId, { completed: true });
            await loadHabits(); // Reload to get updated stats
        } catch (error) {
            console.error('Failed to log habit:', error);
        }
    };

    const openEditModal = (habit) => {
        setEditingHabit(habit);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingHabit(null);
    };

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    const completedToday = habits.filter(h => {
        if (!h.last_completed) return false;
        const lastDate = new Date(h.last_completed).toDateString();
        return lastDate === new Date().toDateString();
    }).length;

    return (
        <div className="dashboard">
            <div className="app-bg"></div>

            <header className="dashboard-header">
                <div className="container flex justify-between items-center">
                    <div className="header-left">
                        <span className="logo">🎯</span>
                        <span className="app-title">Habit Tracker</span>
                    </div>
                    <nav className="header-nav">
                        <Link to="/reviews" className="nav-link">Weekly Reviews</Link>
                        <div className="header-user">
                            <span className="user-greeting">Hi, {user?.name?.split(' ')[0] || 'User'}</span>
                            <button onClick={logout} className="btn btn-ghost">Logout</button>
                        </div>
                    </nav>
                </div>
            </header>

            <main className="dashboard-main container">
                <section className="dashboard-hero animate-fade">
                    <div className="hero-content">
                        <h1>Good to see you! 👋</h1>
                        <p className="text-secondary">{today}</p>
                    </div>
                    <div className="hero-stats">
                        <div className="stat-card">
                            <span className="stat-value">{habits.length}</span>
                            <span className="stat-label">Active Habits</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-value">{completedToday}</span>
                            <span className="stat-label">Completed Today</span>
                        </div>
                    </div>
                </section>

                <section className="habits-section">
                    <div className="section-header">
                        <h2>Your Habits</h2>
                        <button
                            className="btn btn-primary"
                            onClick={() => setShowModal(true)}
                        >
                            + New Habit
                        </button>
                    </div>

                    {loading ? (
                        <div className="loading-container">
                            <div className="spinner"></div>
                        </div>
                    ) : habits.length === 0 ? (
                        <div className="empty-state card animate-fade">
                            <div className="empty-icon">🌱</div>
                            <h3>Start Your Journey</h3>
                            <p className="text-secondary">
                                Create your first habit and begin building positive routines
                            </p>
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowModal(true)}
                            >
                                Create First Habit
                            </button>
                        </div>
                    ) : (
                        <div className="habits-grid">
                            {habits.map((habit, index) => (
                                <HabitCard
                                    key={habit._id}
                                    habit={habit}
                                    onLog={() => handleLogHabit(habit._id)}
                                    onEdit={() => openEditModal(habit)}
                                    onDelete={() => handleDeleteHabit(habit._id)}
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </main>

            {showModal && (
                <HabitModal
                    habit={editingHabit}
                    onSave={editingHabit
                        ? (data) => handleUpdateHabit(editingHabit._id, data)
                        : handleCreateHabit
                    }
                    onClose={closeModal}
                />
            )}
        </div>
    );
}

export default Dashboard;
