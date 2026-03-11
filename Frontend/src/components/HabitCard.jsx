/**
 * HabitCard Component - Individual habit display with actions
 */
import './HabitCard.css';

function HabitCard({ habit, onLog, onEdit, onDelete, style }) {
    const isCompletedToday = () => {
        if (!habit.last_completed) return false;
        const lastDate = new Date(habit.last_completed).toDateString();
        return lastDate === new Date().toDateString();
    };

    const completed = isCompletedToday();

    return (
        <div className={`habit-card card animate-fade ${completed ? 'completed' : ''}`} style={style}>
            <div className="habit-card-header">
                <div className="habit-icon" style={{ background: habit.color }}>
                    {habit.icon}
                </div>
                <div className="habit-actions">
                    <button className="btn btn-ghost btn-icon" onClick={onEdit} title="Edit">
                        ✏️
                    </button>
                    <button className="btn btn-ghost btn-icon" onClick={onDelete} title="Delete">
                        🗑️
                    </button>
                </div>
            </div>

            <div className="habit-content">
                <h3 className="habit-name">{habit.name}</h3>
                {habit.description && (
                    <p className="habit-description">{habit.description}</p>
                )}
            </div>

            <div className="habit-stats">
                <div className="habit-stat">
                    <span className="habit-stat-value">🔥 {habit.current_streak}</span>
                    <span className="habit-stat-label">Current Streak</span>
                </div>
                <div className="habit-stat">
                    <span className="habit-stat-value">⭐ {habit.longest_streak}</span>
                    <span className="habit-stat-label">Best Streak</span>
                </div>
                <div className="habit-stat">
                    <span className="habit-stat-value">📈 {habit.completion_rate}%</span>
                    <span className="habit-stat-label">30-Day Rate</span>
                </div>
            </div>

            <div className="habit-footer">
                <button
                    className={`btn ${completed ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={onLog}
                    disabled={completed}
                    style={{ width: '100%' }}
                >
                    {completed ? '✓ Done Today' : 'Mark Complete'}
                </button>
            </div>
        </div>
    );
}

export default HabitCard;
