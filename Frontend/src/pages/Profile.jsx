/**
 * Profile Page — view and edit user profile
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import './Profile.css';

function Profile() {
    const { user, updateUser } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const profile = await api.getProfile();
            setName(profile.name || '');
            setEmail(profile.email || '');
        } catch (err) {
            console.error('Failed to load profile:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const updated = await api.updateProfile({
                name: name.trim(),
                email: email.trim(),
            });
            updateUser(updated);
            setSuccess('Profile updated successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-page">
                <div className="loading-container"><div className="spinner"></div></div>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="app-bg"></div>

            <section className="profile-header animate-fade">
                <div className="profile-avatar">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <h1>Your Profile</h1>
                <p className="text-secondary">Manage your account details</p>
            </section>

            <section className="profile-form-section animate-fade" style={{ animationDelay: '0.1s' }}>
                <form onSubmit={handleSubmit} className="profile-form card" id="profile-form">
                    {error && <div className="profile-alert profile-alert-error">{error}</div>}
                    {success && <div className="profile-alert profile-alert-success">{success}</div>}

                    <div className="form-group">
                        <label className="form-label">Name</label>
                        <input
                            type="text"
                            className="form-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            id="input-profile-name"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            id="input-profile-email"
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        disabled={saving}
                        style={{ width: '100%' }}
                        id="btn-save-profile"
                    >
                        {saving ? <span className="spinner"></span> : 'Save Changes'}
                    </button>
                </form>
            </section>
        </div>
    );
}

export default Profile;
