import React, { useState, useEffect } from 'react';
import api from '../api';

function Leaderboard({ currentUser }) {
    const [leaderboard, setLeaderboard] = useState([]);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const response = await api.get('/games/leaderboard');
            setLeaderboard(response.data);
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        }
    };

    return (
        <div className="leaderboard">
            <div className="leaderboard-head"><span>RANK</span><span>LEARNER</span><span>LEVEL</span><span>XP</span></div>
            {leaderboard.map((entry, index) => (
                <div className={`leaderboard-row ${currentUser && entry.username === currentUser ? 'current-user' : ''}`} key={entry.username}>
                    <strong className={`rank rank-${index + 1}`}>{String(index + 1).padStart(2, '0')}</strong><span className="leader-user"><span className="avatar avatar-tiny">{entry.username.charAt(0).toUpperCase()}</span>{entry.username}{currentUser && entry.username === currentUser ? <em>YOU</em> : null}</span><span className="leader-level">{entry.level}</span><strong>{entry.points} <small>XP</small></strong>
                </div>
            ))}
        </div>
    );
}

export default Leaderboard;