import React, { useCallback, useEffect, useState } from 'react';
import './styles/App.css';
import api from './api';
import Home from './pages/Home';
import Game from './pages/Game';
import Profile from './pages/Profile';
import RobotAssistant from './components/RobotAssistant';

function App() {
    const [currentPage, setCurrentPage] = useState('home');
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    const refreshUser = useCallback(async (usernameOverride, userIdOverride) => {
        const currentUsername = usernameOverride || user?.username;
        if (!currentUsername) return null;
        const { data } = await api.get(`/users/profile/${encodeURIComponent(currentUsername)}`);
        setUser(current => ({
            ...current,
            id: current?.id || userIdOverride,
            username: data.username,
            points: data.points,
            level: data.level,
            streak: data.streak,
            badges: data.badges
        }));
        return data;
    }, [user?.username]);

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setCurrentPage('home');
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            setAuthLoading(false);
            return;
        }

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (!payload.user_id || !payload.sub || (payload.exp && payload.exp * 1000 < Date.now())) {
                throw new Error('Invalid token');
            }
            api.get(`/users/profile/${encodeURIComponent(payload.sub)}`)
                .then(({ data }) => setUser({
                    id: payload.user_id,
                    username: data.username,
                    points: data.points,
                    level: data.level,
                    streak: data.streak,
                    badges: data.badges
                }))
                .then(() => setCurrentPage('game'))
                .catch(() => localStorage.removeItem('token'))
                .finally(() => setAuthLoading(false));
        } catch (error) {
            localStorage.removeItem('token');
            setAuthLoading(false);
        }
    }, []);

    const renderPage = () => {
        switch (currentPage) {
            case 'home':
                return user
                    ? <Game user={user} setUser={setUser} refreshUser={refreshUser} setCurrentPage={setCurrentPage} />
                    : <Home setCurrentPage={setCurrentPage} setUser={setUser} refreshUser={refreshUser} />;
            case 'game':
                return <Game user={user} setUser={setUser} refreshUser={refreshUser} setCurrentPage={setCurrentPage} />;
            case 'profile':
                return <Profile user={user} setUser={setUser} refreshUser={refreshUser} setCurrentPage={setCurrentPage} />;
            default:
                return <Home setCurrentPage={setCurrentPage} setUser={setUser} refreshUser={refreshUser} />;
        }
    };

    if (authLoading) {
        return <div className="loading">Restoring your session...</div>;
    }

    return (
        <div className={`App ${user ? 'is-authenticated' : 'is-public'}`}>
            {user ? (
                <header className="App-header">
                    <button className="brand-lockup" onClick={() => setCurrentPage('game')} aria-label="Open learning dashboard">
                        <span className="brand-mark">N</span>
                        <span className="brand-copy"><strong>NLP</strong><small>LEARNING LAB</small></span>
                    </button>
                    <nav className="app-nav" aria-label="Main navigation">
                        <button className={currentPage === 'game' ? 'active' : ''} onClick={() => setCurrentPage('game')}>Learn</button>
                        <button className={currentPage === 'profile' ? 'active' : ''} onClick={() => setCurrentPage('profile')}>Leaderboard</button>
                    </nav>
                    <div className="header-account">
                        <span className="header-stat"><span className="stat-dot blue" />{user.points || 0} XP</span>
                        <span className="header-stat"><span className="stat-dot amber" />{user.streak || 0} day streak</span>
                        <button className="account-button" onClick={() => setCurrentPage('profile')} aria-label="Open profile">
                            <span className="avatar avatar-small">{user.username.charAt(0).toUpperCase()}</span>
                            <span className="account-name">{user.username}</span>
                        </button>
                        <button className="logout-button" onClick={logout}>Log out</button>
                    </div>
                </header>
            ) : null}
            <main>{renderPage()}</main>
            {user && <RobotAssistant />}
        </div>
    );
}

export default App;