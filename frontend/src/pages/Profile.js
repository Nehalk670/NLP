import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Leaderboard from '../components/Leaderboard';
import './Profile.css';
import './Profile.css';

function Profile({ user, setCurrentPage }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchProfile();
        }
    }, [user]);

    const fetchProfile = async () => {
        try {
            const response = await axios.get(`http://localhost:8000/users/profile/${user.username}`);
            setProfile(response.data);
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStreak = async () => {
        try {
            await axios.put(`http://localhost:8000/users/update_streak/${user.username}`);
            fetchProfile(); // Refresh profile
        } catch (error) {
            console.error('Error updating streak:', error);
        }
    };

    if (loading) return <div className="loading">Loading profile...</div>;
    if (!profile) return <div className="error">Failed to load profile</div>;

    const getLevelProgress = () => {
        // Simple level calculation
        const levels = { 'Beginner': 0, 'Intermediate': 100, 'Advanced': 200 };
        const currentLevelPoints = levels[profile.level] || 0;
        const nextLevelPoints = levels[Object.keys(levels)[Object.keys(levels).indexOf(profile.level) + 1]] || currentLevelPoints + 100;
        const progress = ((profile.points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
        return Math.min(progress, 100);
    };

    return (
        <div className="profile-container">
            <div className="profile-header">
                <div className="profile-avatar">
                    <span>{profile.username.charAt(0).toUpperCase()}</span>
                </div>
                <div className="profile-info">
                    <h1>{profile.username}</h1>
                    <p className="level-badge">{profile.level}</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">⭐</div>
                    <div className="stat-content">
                        <h3>{profile.points}</h3>
                        <p>Total Points</p>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🔥</div>
                    <div className="stat-content">
                        <h3>{profile.streak}</h3>
                        <p>Day Streak</p>
                    </div>
                    <button onClick={updateStreak} className="streak-button">Update</button>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-content">
                        <h3>{profile.level}</h3>
                        <p>Current Level</p>
                    </div>
                </div>
            </div>

            <div className="progress-section">
                <h2>Level Progress</h2>
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${getLevelProgress()}%` }}
                    ></div>
                </div>
                <p className="progress-text">
                    {profile.points} / {profile.level === 'Advanced' ? profile.points : (profile.level === 'Intermediate' ? 200 : 100)} points to next level
                </p>
            </div>

            <div className="badges-section">
                <h2>🏆 Achievements</h2>
                <div className="badges-grid">
                    {profile.badges.length > 0 ? (
                        profile.badges.map((badge, index) => (
                            <div key={index} className="badge-item">
                                <div className="badge-icon">
                                    {badge.includes('Tokenization') ? '🔤' :
                                        badge.includes('POS') ? '🏷️' :
                                            badge.includes('Stemming') ? '🌱' :
                                                badge.includes('Lemmatization') ? '📚' : '🚫'}
                                </div>
                                <p>{badge}</p>
                            </div>
                        ))
                    ) : (
                        <p className="no-badges">No badges earned yet. Keep playing to unlock achievements!</p>
                    )}
                </div>
            </div>

            <div className="leaderboard-section">
                <h2>🏅 Leaderboard</h2>
                <Leaderboard />
            </div>

            <div className="profile-actions">
                <button onClick={() => setCurrentPage('game')} className="action-button primary">
                    🎮 Back to Game
                </button>
                <button onClick={() => setCurrentPage('home')} className="action-button secondary">
                    🏠 Home
                </button>
            </div>
        </div>
    );
}

export default Profile;