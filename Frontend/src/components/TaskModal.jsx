/**
 * TaskModal – Create / Edit a task
 */
import { useState } from 'react';
import './TaskModal.css';

const PRESET_COLORS = [
    '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
    '#ec4899', '#f43f5e', '#ef4444', '#f97316',
    '#f59e0b', '#eab308', '#84cc16', '#22c55e',
    '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
];

const PRESET_ICONS = ['📝', '💪', '📚', '🧘', '🏃', '💧', '🍎', '🎯', '💰', '🎨', '🛠️', '🚀'];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function TaskModal({ task, onSave, onClose }) {
    const [name, setName] = useState(task?.name || '');
    const [description, setDescription] = useState(task?.description || '');
    const [color, setColor] = useState(task?.color || '#6366f1');
    const [icon, setIcon] = useState(task?.icon || '📝');
    const [frequency, setFrequency] = useState(task?.frequency || 'daily');
    const [targetDays, setTargetDays] = useState(task?.target_days || [0, 1, 2, 3, 4, 5, 6]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const toggleDay = (dayIndex) => {
        const next = targetDays.includes(dayIndex)
            ? targetDays.filter(d => d !== dayIndex)
            : [...targetDays, dayIndex].sort();
        if (next.length === 0) return; // must pick at least one
        setTargetDays(next);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        setSaving(true);
        setError('');
        try {
            await onSave({
                name: name.trim(),
                description: description.trim() || undefined,
                color,
                icon,
                frequency,
                target_days: targetDays,
            });
        } catch (err) {
            setError(err.message || 'Failed to save task');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal animate-fade" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{task ? 'Edit Task' : 'New Task'}</h2>
                    <button className="btn btn-ghost btn-icon" onClick={onClose} id="btn-close-modal">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-body">
                    {error && <div className="modal-error">{error}</div>}

                    {/* Name */}
                    <div className="form-group">
                        <label className="form-label">Task Name</label>
                        <input
                            type="text"
                            className="form-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Review pull requests"
                            maxLength={100}
                            required
                            id="input-task-name"
                        />
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label className="form-label">Description (optional)</label>
                        <textarea
                            className="form-input"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add more context about this task…"
                            rows={3}
                            maxLength={500}
                            id="input-task-desc"
                        />
                    </div>

                    {/* Frequency */}
                    <div className="form-group">
                        <label className="form-label">Frequency</label>
                        <div className="frequency-picker">
                            {['daily', 'weekly', 'custom'].map(f => (
                                <button
                                    key={f}
                                    type="button"
                                    className={`frequency-option ${frequency === f ? 'active' : ''}`}
                                    onClick={() => setFrequency(f)}
                                >
                                    {f.charAt(0).toUpperCase() + f.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Target Days */}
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

                    {/* Icon */}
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

                    {/* Color */}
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

                    {/* Footer */}
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={saving || !name.trim()} id="btn-save-task">
                            {saving ? <span className="spinner"></span> : (task ? 'Save Changes' : 'Create Task')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default TaskModal;
