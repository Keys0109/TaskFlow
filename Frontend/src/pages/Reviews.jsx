/**
 * Weekly Reviews Page
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import './Reviews.css';

function Reviews() {
    const { user, logout } = useAuth();
    const [currentReview, setCurrentReview] = useState(null);
    const [pastReviews, setPastReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);

    useEffect(() => {
        loadReviews();
    }, []);

    const loadReviews = async () => {
        try {
            const [current, past] = await Promise.all([
                api.getCurrentReview().catch(() => null),
                api.getReviews(5),
            ]);
            setCurrentReview(current);
            setPastReviews(past.filter(r => r.id !== current?.id));
        } catch (error) {
            console.error('Failed to load reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateReview = async () => {
        setGenerating(true);
        try {
            const review = await api.generateReview();
            setCurrentReview(review);
        } catch (error) {
            console.error('Failed to generate review:', error);
        } finally {
            setGenerating(false);
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getCompletionColor = (rate) => {
        if (rate >= 80) return 'var(--success)';
        if (rate >= 50) return 'var(--warning)';
        return 'var(--error)';
    };

    return (
        <div className="reviews-page">
            <div className="app-bg"></div>

            <header className="dashboard-header">
                <div className="container flex justify-between items-center">
                    <div className="header-left">
                        <Link to="/" className="back-link">← Back</Link>
                        <span className="app-title">Weekly Reviews</span>
                    </div>
                    <div className="header-user">
                        <span className="user-greeting">Hi, {user?.name?.split(' ')[0] || 'User'}</span>
                        <button onClick={logout} className="btn btn-ghost">Logout</button>
                    </div>
                </div>
            </header>

            <main className="container reviews-main">
                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                    </div>
                ) : (
                    <>
                        <section className="current-review animate-fade">
                            <div className="section-header">
                                <h2>This Week's Review</h2>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleGenerateReview}
                                    disabled={generating}
                                >
                                    {generating ? <span className="spinner"></span> : '🔄 Refresh Review'}
                                </button>
                            </div>

                            {currentReview ? (
                                <div className="review-card card">
                                    <div className="review-header">
                                        <div className="review-dates">
                                            <span className="review-week">
                                                {formatDate(currentReview.week_start)} - {formatDate(currentReview.week_end)}
                                            </span>
                                        </div>
                                        <div
                                            className="overall-rate"
                                            style={{ color: getCompletionColor(currentReview.stats.overall_completion_rate) }}
                                        >
                                            {currentReview.stats.overall_completion_rate}%
                                        </div>
                                    </div>

                                    <div className="review-stats-grid">
                                        <div className="mini-stat">
                                            <span className="mini-stat-value">{currentReview.stats.total_habits}</span>
                                            <span className="mini-stat-label">Habits</span>
                                        </div>
                                        <div className="mini-stat">
                                            <span className="mini-stat-value">{currentReview.stats.total_completions}</span>
                                            <span className="mini-stat-label">Completions</span>
                                        </div>
                                        <div className="mini-stat">
                                            <span className="mini-stat-value">{currentReview.stats.best_day || '-'}</span>
                                            <span className="mini-stat-label">Best Day</span>
                                        </div>
                                        <div className="mini-stat">
                                            <span className="mini-stat-value">{currentReview.stats.worst_day || '-'}</span>
                                            <span className="mini-stat-label">Needs Work</span>
                                        </div>
                                    </div>

                                    <div className="ai-section">
                                        <h4>🤖 AI Analysis</h4>
                                        <p className="ai-analysis">{currentReview.ai_analysis}</p>

                                        {currentReview.ai_suggestions?.length > 0 && (
                                            <div className="ai-suggestions">
                                                <h5>💡 Suggestions</h5>
                                                <ul>
                                                    {currentReview.ai_suggestions.map((suggestion, i) => (
                                                        <li key={i}>{suggestion}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>

                                    {currentReview.stats.habits_breakdown?.length > 0 && (
                                        <div className="habits-breakdown">
                                            <h4>📊 Habit Breakdown</h4>
                                            <div className="habit-bars">
                                                {currentReview.stats.habits_breakdown.map((habit, i) => (
                                                    <div key={i} className="habit-bar-item">
                                                        <div className="habit-bar-header">
                                                            <span className="habit-bar-name">{habit.habit_name}</span>
                                                            <span className="habit-bar-rate">{habit.completion_rate}%</span>
                                                        </div>
                                                        <div className="habit-bar-track">
                                                            <div
                                                                className="habit-bar-fill"
                                                                style={{
                                                                    width: `${habit.completion_rate}%`,
                                                                    background: getCompletionColor(habit.completion_rate)
                                                                }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="empty-review card">
                                    <div className="empty-icon">📊</div>
                                    <h3>No Review Yet</h3>
                                    <p className="text-secondary">Generate your first weekly review to see AI-powered insights</p>
                                    <button
                                        className="btn btn-primary"
                                        onClick={handleGenerateReview}
                                        disabled={generating}
                                    >
                                        {generating ? <span className="spinner"></span> : 'Generate Review'}
                                    </button>
                                </div>
                            )}
                        </section>

                        {pastReviews.length > 0 && (
                            <section className="past-reviews animate-fade" style={{ animationDelay: '0.2s' }}>
                                <h3>Past Reviews</h3>
                                <div className="past-reviews-grid">
                                    {pastReviews.map((review, i) => (
                                        <div key={review.id} className="past-review-card card">
                                            <div className="past-review-header">
                                                <span>{formatDate(review.week_start)} - {formatDate(review.week_end)}</span>
                                                <span
                                                    className="past-review-rate"
                                                    style={{ color: getCompletionColor(review.stats.overall_completion_rate) }}
                                                >
                                                    {review.stats.overall_completion_rate}%
                                                </span>
                                            </div>
                                            <p className="past-review-summary">{review.ai_analysis.slice(0, 100)}...</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default Reviews;
