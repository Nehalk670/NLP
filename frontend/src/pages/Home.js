import React, { useState } from 'react';
import axios from 'axios';
import './Home.css';

function Home({ setCurrentPage, setUser }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAuth = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isRegistering ? '/auth/register' : '/auth/token';
            const data = isRegistering
                ? { username, email, password }
                : new URLSearchParams({ username, password });

            const response = await axios.post(`http://localhost:8000${endpoint}`, data, {
                headers: {
                    'Content-Type': isRegistering ? 'application/json' : 'application/x-www-form-urlencoded'
                }
            });

            if (isRegistering) {
                setError('Registration successful! Please login.');
                setIsRegistering(false);
            } else {
                localStorage.setItem('token', response.data.access_token);
                // Decode JWT token to get user info
                const tokenPayload = JSON.parse(atob(response.data.access_token.split('.')[1]));
                setUser({
                    id: tokenPayload.user_id,
                    username: tokenPayload.sub
                });
                setCurrentPage('game');
            }
        } catch (error) {
            console.error('Auth error:', error);
            if (error.response) {
                setError(error.response.data.detail || 'Authentication failed');
            } else if (error.request) {
                setError('Network error. Please check if the backend is running.');
            } else {
                setError('An error occurred. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="home-container">
            <div className="home-card">
                <div className="home-header">
                    <h1>🧠 NLP Learning Platform</h1>
                    <p>Master Natural Language Processing through fun games!</p>
                </div>

                <div className="auth-tabs">
                    <button
                        className={!isRegistering ? 'active' : ''}
                        onClick={() => setIsRegistering(false)}
                    >
                        Login
                    </button>
                    <button
                        className={isRegistering ? 'active' : ''}
                        onClick={() => setIsRegistering(true)}
                    >
                        Register
                    </button>
                </div>

                <form onSubmit={handleAuth} className="auth-form">
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            placeholder="Enter your username"
                        />
                    </div>

                    {isRegistering && (
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="Enter your email"
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Enter your password"
                        />
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <button type="submit" className="auth-button" disabled={loading}>
                        {loading ? 'Please wait...' : (isRegistering ? 'Create Account' : 'Login')}
                    </button>
                </form>

                <div className="features-preview">
                    <h3>What you'll learn:</h3>
                    <div className="feature-list">
                        <div className="feature-item">🔤 Tokenization</div>
                        <div className="feature-item">🚫 Stopword Removal</div>
                        <div className="feature-item">🏷️ POS Tagging</div>
                        <div className="feature-item">🌱 Stemming</div>
                        <div className="feature-item">📚 Lemmatization</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Home;