/**
 * HabitModal Component - Create/Edit habit form
 */
import { useState } from 'react';
import './HabitModal.css';

const PRESET_COLORS = [
    '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
    '#ec4899', '#f43f5e', '#ef4444', '#f97316',
    '#f59e0b', '#eab308', '#84cc16', '#22c55e',
    '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
];

const PRESET_ICONS = ['📝', '💪', '📚', '🧘', '🏃', '💧', '🍎', '😴', '🎯', '💰', '🎨', '🎵'];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function HabitModal({ habit, onSave, onClose }) {
    const [name, setName] = useState(habit?.name || '');
    const [description, setDescription] = useState(habit?.description || '');
    const [color, setColor] = useState(habit?.color || '#6366f1');
    const [icon, setIcon] = useState(habit?.icon || '📝');
    const [targetDays, setTargetDays] = useState(habit?.target_days || [0, 1, 2, 3, 4, 5, 6]);
    const [saving, setSaving] = useState(false);

    const toggleDay = (dayIndex) => {
        if (targetDays.includes(dayIndex)) {
            setTargetDays(targetDays.filter(d => d !== dayIndex));
        } else {
            setTargetDays([...targetDays, dayIndex].sort());
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setSaving(true);
        try {
            await onSave({
                name: name.trim(),
                description: description.trim() || null,
                color,
                icon,
                target_days: targetDays,
                frequency: 'daily',
            });
        } catch (error) {
            console.error('Failed to save habit:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal animate-fade" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{habit ? 'Edit Habit' : 'New Habit'}</h2>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-body">
                    <div className="form-group">
                        <label className="form-label">Habit Name</label>
                        <input
                            type="text"
                            className="form-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Morning meditation"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Description (optional)</label>
                        <textarea
                            className="form-input"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What's this habit about?"
                            rows={3}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Icon</label>
                        <div className="icon-picker">
                            {PRESET_ICONS.map((i) => (
                                <button
                                    key={i}
                                    type="button"
                                    className={`icon-option ${icon === i ? 'active' : ''}`}
                                    onClick={() => setIcon(i)}
                                >
                                    {i}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Color</label>
                        <div className="color-picker">
                            {PRESET_COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    className={`color-option ${color === c ? 'active' : ''}`}
                                    style={{ background: c }}
                                    onClick={() => setColor(c)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Target Days</label>
                        <div className="days-picker">
                            {DAYS.map((day, index) => (
                                <button
                                    key={day}
                                    type="button"
                                    className={`day-option ${targetDays.includes(index) ? 'active' : ''}`}
                                    onClick={() => toggleDay(index)}
                                >
                                    {day}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={saving || !name.trim()}>
                            {saving ? <span className="spinner"></span> : (habit ? 'Save Changes' : 'Create Habit')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default HabitModal;
