/**
 * Sidebar navigation component
 */
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Sidebar.css';

function Sidebar() {
    const { user, logout } = useAuth();

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <span className="sidebar-logo">⚡</span>
                <span className="sidebar-title">TaskFlow</span>
            </div>

            <nav className="sidebar-nav">
                <NavLink
                    to="/"
                    end
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    id="nav-dashboard"
                >
                    <span className="sidebar-link-icon">📋</span>
                    <span>Dashboard</span>
                </NavLink>

                <NavLink
                    to="/profile"
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                    id="nav-profile"
                >
                    <span className="sidebar-link-icon">👤</span>
                    <span>Profile</span>
                </NavLink>
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="sidebar-user-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="sidebar-user-info">
                        <span className="sidebar-user-name">{user?.name || 'User'}</span>
                        <span className="sidebar-user-email">{user?.email || ''}</span>
                    </div>
                </div>
                <button onClick={logout} className="sidebar-logout" id="btn-logout" title="Logout">
                    🚪
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
