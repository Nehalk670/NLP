import React, { useState, useEffect, useCallback } from 'react';
import api from '../api';
import GameBoard from '../components/GameBoard';
import './Game.css';

function Game({ user, setUser, refreshUser, setCurrentPage }) {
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
        { number: 1, task_type: 'tokenization', name: 'Tokenization', description: 'Break language into its smallest useful units.' },
        { number: 2, task_type: 'stopword_removal', name: 'Stopword Removal', description: 'Filter words that add little meaning.' },
        { number: 3, task_type: 'pos_tagging', name: 'POS Tagging', description: 'Read the grammatical role of every word.' },
        { number: 4, task_type: 'stemming', name: 'Stemming', description: 'Reduce words to their recognizable roots.' },
        { number: 5, task_type: 'lemmatization', name: 'Lemmatization', description: 'Find the dictionary form behind context.' }
    ];

    const initializeUserProgress = useCallback(async () => {
        try {
            await api.post('/games/initialize_progress', null, { params: { user_id: user.id } });
        } catch (error) {
            console.error('Error initializing progress:', error);
        }
    }, [user]);

    const loadUserProgress = useCallback(async () => {
        try {
            const response = await api.get(`/games/user_progress/${user.id}`);
            setUserProgress(response.data);
        } catch (error) {
            console.error('Error loading progress:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!user) return;
        setPoints(user.points || 0);
        const load = async () => {
            await initializeUserProgress();
            await loadUserProgress();
        };
        load();
    }, [user, initializeUserProgress, loadUserProgress]);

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
            const response = await api.post('/games/generate_task', {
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
            const response = await api.post('/games/generate_task', {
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
        const answerIsEmpty = Array.isArray(userAnswer)
            ? userAnswer.length === 0 || userAnswer.some(item => !item.tag)
            : !userAnswer.trim();
        if (answerIsEmpty) {
            setError('Please enter an answer.');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const response = await api.post('/games/submit_answer', {
                user_id: user.id,
                task_type: currentTask.task_type,
                input_text: currentTask.input_text,
                user_answer: userAnswer
            });

            setResult(response.data);
            await refreshUser();
            await loadUserProgress();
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

    if (!user) {
        return (
            <div className="error">
                <p>Please log in before playing.</p>
                <button onClick={() => setCurrentPage('home')}>Go to Login</button>
            </div>
        );
    }

    if (loading && showLevelSelect) {
        return <div className="loading">Loading your progress...</div>;
    }

    if (showLevelSelect) {
        const completedCount = userProgress.filter(progress => progress.is_completed).length;
        const progressPercent = Math.round((completedCount / levels.length) * 100);
        return (
            <div className="dashboard-page">
                <section className="dashboard-hero">
                    <div><p className="eyebrow">LEARNING DASHBOARD</p><h1>Welcome back, <span>{user.username}</span></h1><p>Continue your NLP journey, one concept at a time.</p></div>
                    <div className="hero-progress"><div className="progress-ring" style={{ '--progress': `${progressPercent * 3.6}deg` }}><strong>{progressPercent}%</strong></div><span>Path progress</span></div>
                </section>
                <section className="stats-row">
                    <div className="dashboard-stat"><span className="stat-icon blue-icon">✦</span><div><small>TOTAL XP</small><strong>{points}</strong></div><em>+30 per level</em></div>
                    <div className="dashboard-stat"><span className="stat-icon green-icon">↗</span><div><small>CURRENT LEVEL</small><strong>{user.level || 'Beginner'}</strong></div><em>Keep going</em></div>
                    <div className="dashboard-stat"><span className="stat-icon amber-icon">◒</span><div><small>STREAK</small><strong>{user.streak || 0} days</strong></div><em>Build the habit</em></div>
                    <div className="dashboard-stat"><span className="stat-icon violet-icon">◎</span><div><small>COMPLETION</small><strong>{completedCount} / 5</strong></div><em>{progressPercent}% complete</em></div>
                </section>
                <div className="section-heading"><div><p className="eyebrow">YOUR CURRICULUM</p><h2>The learning path</h2></div><span>{completedCount} of 5 levels completed</span></div>
                <div className="levels-grid">
                    {levels.map(level => {
                        const progress = userProgress.find(p => p.level_number === level.number);
                        const isUnlocked = progress ? progress.is_unlocked : level.number === 1;
                        const isCompleted = progress ? progress.is_completed : false;

                        return (
                            <button
                                key={level.number}
                                className={`level-card ${isUnlocked ? 'unlocked' : 'locked'} ${isCompleted ? 'completed' : ''}`}
                                onClick={() => isUnlocked && startLevel(level)}
                                disabled={!isUnlocked}
                            >
                                <div className="level-number">0{level.number}</div>
                                <div className="level-info">
                                    <div className="level-kicker">LEVEL {String(level.number).padStart(2, '0')}</div><h3>{level.name}</h3>
                                    <p>{level.description}</p>
                                    {progress && (
                                        <div className="level-stats">
                                            <span>Best: {progress.best_score} pts</span>
                                            <span>Attempts: {progress.attempts}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="level-action">{isCompleted ? <><span className="status-check">✓</span> Completed</> : isUnlocked ? <>Continue <span>→</span></> : <><span>↗</span> Locked</>}</div>
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    if (!currentTask) {
        return (
            <div className="text-input-screen">
                <button onClick={backToLevels} className="back-button">← Back to path</button>
                <p className="eyebrow">LEVEL {String(selectedLevel.number).padStart(2, '0')}</p><h2>{selectedLevel.name}</h2>
                <p>{selectedLevel.description}</p>

                <div className="text-input-section">
                        <label htmlFor="custom-text">Choose the text for your challenge</label>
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
                    <button onClick={backToLevels} className="back-button">← Back to path</button>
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
                <div><p className="eyebrow">LEVEL {String(selectedLevel.number).padStart(2, '0')}</p><h2>{selectedLevel.name}</h2></div>
                <div className="points-display">
                    <span className="points-icon">✦</span>
                    <span className="points-value">{points}</span>
                    <span className="points-label">Points</span>
                </div>
            </div>

            <div className="game-actions">
                <button onClick={backToLevels} className="back-button">
                    ← Back to path
                </button>
                <button onClick={changeText} className="change-text-button">
                    Change text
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