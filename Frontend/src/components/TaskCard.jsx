/**
 * TaskCard – displays a single task with stats and actions
 */
import './TaskCard.css';

function TaskCard({ task, onEdit, onDelete, style }) {
    const frequencyLabel = {
        daily: 'Daily',
        weekly: 'Weekly',
        custom: 'Custom',
    };

    return (
        <div className="task-card card animate-fade" style={style} id={`task-${task._id}`}>
            {/* Header */}
            <div className="task-card-header">
                <div className="task-icon" style={{ background: task.color || '#6366f1' }}>
                    {task.icon || '📝'}
                </div>
                <div className="task-card-actions">
                    <button className="btn btn-ghost btn-icon" onClick={onEdit} title="Edit" id={`edit-task-${task._id}`}>
                        ✏️
                    </button>
                    <button className="btn btn-ghost btn-icon" onClick={onDelete} title="Delete" id={`delete-task-${task._id}`}>
                        🗑️
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="task-card-content">
                <h3 className="task-name">{task.name}</h3>
                {task.description && (
                    <p className="task-description">{task.description}</p>
                )}
                <span className="task-frequency-badge">
                    {frequencyLabel[task.frequency] || task.frequency}
                </span>
            </div>

            {/* Stats */}
            <div className="task-stats">
                <div className="task-stat">
                    <span className="task-stat-value">🔥 {task.current_streak}</span>
                    <span className="task-stat-label">Streak</span>
                </div>
                <div className="task-stat">
                    <span className="task-stat-value">⭐ {task.longest_streak}</span>
                    <span className="task-stat-label">Best</span>
                </div>
                <div className="task-stat">
                    <span className="task-stat-value">📈 {task.completion_rate ?? 0}%</span>
                    <span className="task-stat-label">30d Rate</span>
                </div>
            </div>

            {/* Completion bar */}
            <div className="task-progress-track">
                <div
                    className="task-progress-fill"
                    style={{
                        width: `${Math.min(task.completion_rate ?? 0, 100)}%`,
                        background: task.color || 'var(--accent-primary)',
                    }}
                />
            </div>
        </div>
    );
}

export default TaskCard;
