import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GameBoard from '../components/GameBoard';
import './Game.css';

function Game({ user, setCurrentPage }) {
    const [userProgress, setUserProgress] = useState([]);
    const [selectedLevel, setSelectedLevel] = useState(null);
    const [customText, setCustomText] = useState('');
    const [currentTask, setCurrentTask] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [result, setResult] = useState(null);
    const [points, setPoints] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showLevelSelect, setShowLevelSelect] = useState(true);

    const levels = [
        { number: 1, task_type: 'tokenization', name: 'Tokenization', icon: '🔤', description: 'Split text into tokens' },
        { number: 2, task_type: 'stopword_removal', name: 'Stopword Removal', icon: '🚫', description: 'Remove common words' },
        { number: 3, task_type: 'pos_tagging', name: 'POS Tagging', icon: '🏷️', description: 'Tag parts of speech' },
        { number: 4, task_type: 'stemming', name: 'Stemming', icon: '🌱', description: 'Find word stems' },
        { number: 5, task_type: 'lemmatization', name: 'Lemmatization', icon: '📚', description: 'Find base forms' }
    ];

    useEffect(() => {
        if (user) {
            initializeUserProgress();
            loadUserProgress();
        }
    }, [user]);

    const initializeUserProgress = async () => {
        try {
            await axios.post(`http://localhost:8000/games/initialize_progress?user_id=${user.id}`);
        } catch (error) {
            console.error('Error initializing progress:', error);
        }
    };

    const loadUserProgress = async () => {
        try {
            const response = await axios.get(`http://localhost:8000/games/user_progress/${user.id}`);
            setUserProgress(response.data);
        } catch (error) {
            console.error('Error loading progress:', error);
        } finally {
            setLoading(false);
        }
    };

    const startLevel = (level) => {
        const progress = userProgress.find(p => p.level_number === level.number);
        if (!progress || !progress.is_unlocked) {
            setError('This level is locked. Complete the previous level first!');
            return;
        }
        setSelectedLevel(level);
        setShowLevelSelect(false);
        setCustomText('');
        setCurrentTask(null);
        setUserAnswer('');
        setResult(null);
        setError('');

        // Automatically generate a task with sample text for this level
        generateTaskForLevel(level);
    };

    const generateTaskForLevel = async (level) => {
        // Use sample texts based on the level type
        const sampleTexts = {
            tokenization: "Hello world! This is a sample text for tokenization. It contains multiple sentences and punctuation.",
            stopword_removal: "The quick brown fox jumps over the lazy dog. This is a common sentence used for testing purposes.",
            pos_tagging: "The cat sat on the mat. John went to the store to buy some milk and bread.",
            stemming: "The cats are running and jumping. They were playing with their toys happily.",
            lemmatization: "The children were playing in the garden. They had been running for hours."
        };

        const sampleText = sampleTexts[level.task_type] || "This is a sample text for NLP processing. Please analyze it according to the task requirements.";

        setLoading(true);
        setError('');
        try {
            const response = await axios.post('http://localhost:8000/games/generate_task', {
                task_type: level.task_type,
                input_text: sampleText
            });
            setCurrentTask(response.data);
            setUserAnswer('');
            setResult(null);
        } catch (error) {
            console.error('Error generating task:', error);
            setError('Failed to load game task. Please check if the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    const generateTaskWithCustomText = async () => {
        if (!customText.trim()) {
            setError('Please enter some text to work with.');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const response = await axios.post('http://localhost:8000/games/generate_task', {
                task_type: selectedLevel.task_type,
                input_text: customText.trim()
            });
            setCurrentTask(response.data);
            setUserAnswer('');
            setResult(null);
        } catch (error) {
            console.error('Error generating task:', error);
            setError('Failed to load game task. Please check if the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    const submitAnswer = async () => {
        if (!userAnswer.trim()) {
            setError('Please enter an answer.');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const response = await axios.post('http://localhost:8000/games/submit_answer', {
                user_id: user.id,
                task_type: currentTask.task_type,
                input_text: currentTask.input_text,
                user_answer: userAnswer
            });

            setResult(response.data);
            if (response.data.is_correct) {
                setPoints(points + response.data.points_awarded);
                // Reload progress to see if next level was unlocked
                loadUserProgress();
            }
        } catch (error) {
            console.error('Error submitting answer:', error);
            setError('Failed to submit answer. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const backToLevels = () => {
        setShowLevelSelect(true);
        setSelectedLevel(null);
        setCurrentTask(null);
        setResult(null);
        setError('');
    };

    const changeText = () => {
        setCurrentTask(null);
        setResult(null);
        setError('');
        setCustomText(currentTask ? currentTask.input_text : '');
    };

    if (loading && showLevelSelect) {
        return <div className="loading">Loading your progress...</div>;
    }

    if (showLevelSelect) {
        return (
            <div className="level-select">
                <h2>🎮 Choose Your Level</h2>
                <div className="levels-grid">
                    {levels.map(level => {
                        const progress = userProgress.find(p => p.level_number === level.number);
                        const isUnlocked = progress ? progress.is_unlocked : level.number === 1;
                        const isCompleted = progress ? progress.is_completed : false;

                        return (
                            <div
                                key={level.number}
                                className={`level-card ${isUnlocked ? 'unlocked' : 'locked'} ${isCompleted ? 'completed' : ''}`}
                                onClick={() => isUnlocked && startLevel(level)}
                            >
                                <div className="level-icon">{level.icon}</div>
                                <div className="level-info">
                                    <h3>Level {level.number}</h3>
                                    <h4>{level.name}</h4>
                                    <p>{level.description}</p>
                                    {progress && (
                                        <div className="level-stats">
                                            <span>Best: {progress.best_score} pts</span>
                                            <span>Attempts: {progress.attempts}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="level-status">
                                    {isCompleted ? '✅' : isUnlocked ? '🔓' : '🔒'}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    if (!currentTask) {
        return (
            <div className="text-input-screen">
                <h2>{selectedLevel.icon} Level {selectedLevel.number}: {selectedLevel.name}</h2>
                <p>{selectedLevel.description}</p>

                <div className="text-input-section">
                    <label htmlFor="custom-text">Enter your text to work with:</label>
                    <textarea
                        id="custom-text"
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        placeholder="Type or paste any text here..."
                        rows={4}
                        className="custom-text-input"
                    />
                    <button
                        onClick={generateTaskWithCustomText}
                        className="start-task-button"
                        disabled={!customText.trim()}
                    >
                        Start Task
                    </button>
                </div>

                <div className="screen-actions">
                    <button onClick={backToLevels} className="back-button">
                        ← Back to Levels
                    </button>
                    <button onClick={() => generateTaskForLevel(selectedLevel)} className="sample-button">
                        Use Sample Text
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}
            </div>
        );
    }

    return (
        <div className="game-container">
            <div className="game-header">
                <h2>{selectedLevel.icon} Level {selectedLevel.number}: {selectedLevel.name}</h2>
                <div className="points-display">
                    <span className="points-icon">⭐</span>
                    <span className="points-value">{points}</span>
                    <span className="points-label">Points</span>
                </div>
            </div>

            <div className="game-actions">
                <button onClick={backToLevels} className="back-button">
                    ← Back to Levels
                </button>
                <button onClick={changeText} className="change-text-button">
                    ✏️ Change Text
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            {loading && <div className="loading">Loading...</div>}

            {!loading && currentTask && (
                <GameBoard
                    task={currentTask}
                    userAnswer={userAnswer}
                    setUserAnswer={setUserAnswer}
                    onSubmit={submitAnswer}
                    result={result}
                    loading={loading}
                />
            )}
        </div>
    );
}

export default Game;