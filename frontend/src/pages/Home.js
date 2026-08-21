import React, { useState } from 'react';
import api from '../api';
import './Home.css';

function Home({ setCurrentPage, setUser, refreshUser }) {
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

            const response = await api.post(endpoint, data, {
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
                await refreshUser(tokenPayload.sub, tokenPayload.user_id);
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
            <section className="home-intro">
                <div className="intro-brand"><span className="brand-mark">N</span><span>NLP LEARNING LAB</span></div>
                <div className="intro-content">
                    <p className="eyebrow">THE PRACTICAL NLP WORKSPACE</p>
                    <h1>Learn NLP<br /><span>by playing.</span></h1>
                    <p className="intro-copy">Master the building blocks of Natural Language Processing through focused, interactive challenges.</p>
                    <div className="intro-features">
                        <span><i>01</i> Five NLP challenges</span>
                        <span><i>02</i> Skill progression</span>
                        <span><i>03</i> Live leaderboard</span>
                    </div>
                </div>
                <div className="token-art" aria-hidden="true"><span>tokens</span><b>noun</b><b>verb</b><b>syntax</b><b>lemma</b></div>
            </section>
            <section className="home-card">
                <div className="home-header">
                    <p className="eyebrow">YOUR LEARNING SPACE</p>
                    <h2>{isRegistering ? 'Create your account' : 'Welcome back'}</h2>
                    <p>{isRegistering ? 'Start building your NLP toolkit.' : 'Pick up where you left off.'}</p>
                </div>

                <div className="auth-tabs">
                    <button
                        className={!isRegistering ? 'active' : ''}
                        onClick={() => setIsRegistering(false)}
                    >
                        Sign in
                    </button>
                    <button
                        className={isRegistering ? 'active' : ''}
                        onClick={() => setIsRegistering(true)}
                    >
                        Create account
                    </button>
                </div>

                <form onSubmit={handleAuth} className="auth-form">
                    <div className="form-group">
                            <label htmlFor="username">Username</label>
                        <input
                            id="username" type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            placeholder="Enter your username"
                        />
                    </div>

                    {isRegistering && (
                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email" type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="Enter your email"
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password" type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Enter your password"
                        />
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <button type="submit" className="auth-button" disabled={loading}>
                        {loading ? 'Working...' : (isRegistering ? 'Create account' : 'Sign in')} <span>→</span>
                    </button>
                </form>

                <div className="features-preview">
                    <h3>Five steps to fluency</h3>
                    <div className="feature-list">
                        <div className="feature-item"><b>01</b> Tokenization</div><div className="feature-item"><b>02</b> Stopword removal</div>
                        <div className="feature-item"><b>03</b> POS tagging</div><div className="feature-item"><b>04</b> Stemming</div>
                        <div className="feature-item"><b>05</b> Lemmatization</div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Home;