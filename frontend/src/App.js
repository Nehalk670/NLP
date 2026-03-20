import React, { useState } from 'react';
import './styles/App.css';
import Home from './pages/Home';
import Game from './pages/Game';
import Profile from './pages/Profile';
import RobotAssistant from './components/RobotAssistant';

function App() {
    const [currentPage, setCurrentPage] = useState('home');
    const [user, setUser] = useState(null);

    const renderPage = () => {
        switch (currentPage) {
            case 'home':
                return <Home setCurrentPage={setCurrentPage} setUser={setUser} />;
            case 'game':
                return <Game user={user} setCurrentPage={setCurrentPage} />;
            case 'profile':
                return <Profile user={user} setCurrentPage={setCurrentPage} />;
            default:
                return <Home setCurrentPage={setCurrentPage} setUser={setUser} />;
        }
    };

    return (
        <div className="App">
            <header className="App-header">
                <h1>NLP Gamification Platform</h1>
                <nav>
                    <button onClick={() => setCurrentPage('home')}>Home</button>
                    <button onClick={() => setCurrentPage('game')}>Play Game</button>
                    <button onClick={() => setCurrentPage('profile')}>Profile</button>
                </nav>
            </header>
            <main>
                {renderPage()}
            </main>
            <RobotAssistant />
        </div>
    );
}

export default App;