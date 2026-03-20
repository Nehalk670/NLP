import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Leaderboard() {
    const [leaderboard, setLeaderboard] = useState([]);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const response = await axios.get('http://localhost:8000/games/leaderboard');
            setLeaderboard(response.data);
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        }
    };

    return (
        <div className="leaderboard">
            <h3>Leaderboard</h3>
            <ol>
                {leaderboard.map((user, index) => (
                    <li key={index}>
                        {user.username} - {user.points} points ({user.level})
                    </li>
                ))}
            </ol>
        </div>
    );
}

export default Leaderboard;