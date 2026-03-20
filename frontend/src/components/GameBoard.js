
import React, { useState, useEffect } from 'react';
import './GameBoard.css';

function GameBoard({ task, userAnswer, setUserAnswer, onSubmit, result, loading }) {

    const [selectedWords, setSelectedWords] = useState([]);
    const [matchedPairs, setMatchedPairs] = useState({});
    const [posTags, setPosTags] = useState({});
    const [stemMatches, setStemMatches] = useState({});
    const [lemmaMatches, setLemmaMatches] = useState({});
    const [selectedWord, setSelectedWord] = useState(null);
    const [selectedStem, setSelectedStem] = useState(null);
    const [selectedLemma, setSelectedLemma] = useState(null);

    // ✅ USE BACKEND TOKENS
    const words = task.tokens || task.input_text.split(' ');

    useEffect(() => {
        setSelectedWords([]);
        setMatchedPairs({});
        setPosTags({});
        setStemMatches({});
        setLemmaMatches({});
        setSelectedWord(null);
        setSelectedStem(null);
        setSelectedLemma(null);
    }, [task]);

    const renderTaskInstructions = () => {
        switch (task.task_type) {
            case 'tokenization':
                return "Click on the tokens. Select all correct tokens!";
            case 'stopword_removal':
                return "Click on the stopwords to remove them.";
            case 'pos_tagging':
                return "Assign the correct POS tag.";
            case 'stemming':
                return "Match words with their stems.";
            case 'lemmatization':
                return "Match words with their lemmas.";
            default:
                return "Complete the NLP task.";
        }
    };

    const getTaskIcon = () => {
        switch (task.task_type) {
            case 'tokenization': return '🔤';
            case 'stopword_removal': return '🚫';
            case 'pos_tagging': return '🏷️';
            case 'stemming': return '🌱';
            case 'lemmatization': return '📚';
            default: return '🎯';
        }
    };

    // ✅ FIXED WORD CLICK HANDLER
    const handleWordClick = (index) => {

        if (task.task_type === 'stopword_removal') {

            const newSelected = selectedWords.includes(index)
                ? selectedWords.filter(i => i !== index)
                : [...selectedWords, index];

            setSelectedWords(newSelected);

            const remainingWords = words.filter((_, i) => !newSelected.includes(i));
            setUserAnswer(remainingWords.join(' '));

        }

        else if (task.task_type === 'tokenization') {

            const newSelected = selectedWords.includes(index)
                ? selectedWords.filter(i => i !== index)
                : [...selectedWords, index];

            setSelectedWords(newSelected);

            const selectedTokens = newSelected.map(i => words[i]);
            setUserAnswer(selectedTokens.join(' '));
        }
    };

    const handlePosTagChange = (wordIndex, tag) => {

        const newTags = { ...posTags, [wordIndex]: tag };
        setPosTags(newTags);

        const taggedWords = words
            .map((word, index) => `${word}/${newTags[index] || ''}`)
            .join(' ');

        setUserAnswer(taggedWords);
    };

    const renderGameContent = () => {

        switch (task.task_type) {

            case 'tokenization':
                return (
                    <div className="tokenization-game">
                        <p>Select tokens:</p>

                        <div className="word-grid">

                            {words.map((word, index) => (

                                <button
                                    key={index}
                                    className={`word-button ${selectedWords.includes(index) ? 'selected' : ''}`}
                                    onClick={() => handleWordClick(index)}
                                >
                                    {word}
                                </button>

                            ))}

                        </div>
                    </div>
                );

            case 'stopword_removal':
                return (
                    <div className="stopword-game">

                        <p>Click stopwords to remove them</p>

                        <div className="word-grid">

                            {words.map((word, index) => (

                                <button
                                    key={index}
                                    className={`word-button ${selectedWords.includes(index) ? 'removed' : ''}`}
                                    onClick={() => handleWordClick(index)}
                                >
                                    {word}
                                </button>

                            ))}

                        </div>

                        <div className="result-preview">
                            <strong>Result:</strong> {userAnswer}
                        </div>

                    </div>
                );

            case 'pos_tagging':

                const posOptions = ['NN', 'VB', 'JJ', 'RB', 'DT', 'IN', 'PRP', 'CC'];

                return (

                    <div className="pos-tagging-game">

                        {words.map((word, index) => (

                            <div key={index} className="pos-tag-pair">

                                <span>{word}</span>

                                <select
                                    value={posTags[index] || ''}
                                    onChange={(e) => handlePosTagChange(index, e.target.value)}
                                >

                                    <option value="">Tag</option>

                                    {posOptions.map(tag => (
                                        <option key={tag} value={tag}>{tag}</option>
                                    ))}

                                </select>

                            </div>

                        ))}

                    </div>
                );

            default:

                return (
                    <input
                        type="text"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        placeholder="Enter answer"
                    />
                );
        }
    };

    return (

        <div className="game-board">

            <div className="task-header">
                <div className="task-icon">{getTaskIcon()}</div>
                <h3>{task.task_type.replace('_', ' ').toUpperCase()}</h3>
            </div>

            <div className="task-content">

                <div className="input-text">
                    <h4>Input Text:</h4>
                    <div className="text-display">"{task.input_text}"</div>
                </div>

                <div className="task-instructions">
                    <p>{renderTaskInstructions()}</p>
                </div>

                <div className="game-area">
                    {renderGameContent()}
                </div>

                <button
                    onClick={onSubmit}
                    disabled={loading || !userAnswer.trim()}
                    className="submit-button"
                >
                    {loading ? "Checking..." : "Submit Answer"}
                </button>

            </div>

            {result && (

                <div className={`result ${result.is_correct ? 'correct' : 'incorrect'}`}>

                    <h4>{result.is_correct ? "Correct!" : "Incorrect"}</h4>

                    <p>Points: {result.points_awarded}</p>

                    {!result.is_correct && result.hint && (
                        <p><strong>Hint:</strong> {result.hint}</p>
                    )}

                    {result.explanation && (
                        <p><strong>Explanation:</strong> {result.explanation}</p>
                    )}

                </div>

            )}

        </div>
    );
}

export default GameBoard;
