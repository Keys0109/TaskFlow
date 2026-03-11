/**
 * Dashboard Page — Task management view
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import './Dashboard.css';

const FILTER_TABS = ['all', 'active', 'inactive'];

function Dashboard() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [filter, setFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadTasks();
    }, []);

    const loadTasks = async () => {
        try {
            const data = await api.getTasks();
            setTasks(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to load tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTask = async (taskData) => {
        const newTask = await api.createTask(taskData);
        setTasks([...tasks, newTask]);
        setShowModal(false);
    };

    const handleUpdateTask = async (id, taskData) => {
        const updated = await api.updateTask(id, taskData);
        setTasks(tasks.map(t => t._id === id ? { ...t, ...updated } : t));
        setEditingTask(null);
        setShowModal(false);
    };

    const handleDeleteTask = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        try {
            await api.deleteTask(id);
            setTasks(tasks.filter(t => t._id !== id));
        } catch (error) {
            console.error('Failed to delete task:', error);
        }
    };

    const openEditModal = (task) => {
        setEditingTask(task);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingTask(null);
    };

    // ─── Derived state ──────────────────────────────────────────────

    const filteredTasks = tasks.filter(task => {
        // Text search
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            if (!task.name.toLowerCase().includes(q) &&
                !(task.description || '').toLowerCase().includes(q)) {
                return false;
            }
        }
        // Tab filter
        if (filter === 'active') return task.is_active !== false;
        if (filter === 'inactive') return task.is_active === false;
        return true;
    });

    const totalTasks = tasks.length;
    const avgCompletionRate = tasks.length > 0
        ? Math.round(tasks.reduce((s, t) => s + (t.completion_rate ?? 0), 0) / tasks.length)
        : 0;
    const totalCompletions = tasks.reduce((s, t) => s + (t.total_completions ?? 0), 0);

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    });

    return (
        <div className="dashboard">
            <div className="app-bg"></div>

            {/* Hero */}
            <section className="dashboard-hero animate-fade">
                <div className="hero-content">
                    <h1>Good to see you, {user?.name?.split(' ')[0] || 'there'}! 👋</h1>
                    <p className="text-secondary">{today}</p>
                </div>
                <div className="hero-stats">
                    <div className="stat-card">
                        <span className="stat-value">{totalTasks}</span>
                        <span className="stat-label">Total Tasks</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-value">{avgCompletionRate}%</span>
                        <span className="stat-label">Avg. Rate</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-value">{totalCompletions}</span>
                        <span className="stat-label">Completions</span>
                    </div>
                </div>
            </section>

            {/* Toolbar */}
            <section className="dashboard-toolbar">
                <div className="toolbar-left">
                    <div className="filter-tabs">
                        {FILTER_TABS.map(tab => (
                            <button
                                key={tab}
                                className={`filter-tab ${filter === tab ? 'active' : ''}`}
                                onClick={() => setFilter(tab)}
                                id={`filter-${tab}`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </div>
                    <div className="search-box">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Search tasks…"
                            className="search-input"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            id="input-search"
                        />
                    </div>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setShowModal(true)}
                    id="btn-new-task"
                >
                    + New Task
                </button>
            </section>

            {/* Tasks grid */}
            <section className="tasks-section">
                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                    </div>
                ) : filteredTasks.length === 0 ? (
                    <div className="empty-state card animate-fade">
                        <div className="empty-icon">🚀</div>
                        <h3>{searchQuery ? 'No matching tasks' : 'No Tasks Yet'}</h3>
                        <p className="text-secondary">
                            {searchQuery
                                ? 'Try a different search term'
                                : 'Create your first task and start getting things done'}
                        </p>
                        {!searchQuery && (
                            <button
                                className="btn btn-primary"
                                onClick={() => setShowModal(true)}
                                id="btn-empty-create"
                            >
                                Create First Task
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="tasks-grid">
                        {filteredTasks.map((task, index) => (
                            <TaskCard
                                key={task._id}
                                task={task}
                                onEdit={() => openEditModal(task)}
                                onDelete={() => handleDeleteTask(task._id)}
                                style={{ animationDelay: `${index * 0.06}s` }}
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* Modal */}
            {showModal && (
                <TaskModal
                    task={editingTask}
                    onSave={editingTask
                        ? (data) => handleUpdateTask(editingTask._id, data)
                        : handleCreateTask
                    }
                    onClose={closeModal}
                />
            )}
        </div>
    );
}

export default Dashboard;
