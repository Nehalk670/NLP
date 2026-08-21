
import React, { useState, useEffect } from 'react';
import './GameBoard.css';

function GameBoard({ task, userAnswer, setUserAnswer, onSubmit, result, loading }) {

    const [selectedWords, setSelectedWords] = useState([]);
    const [posTags, setPosTags] = useState({});

    // ✅ USE BACKEND TOKENS
    const words = task.tokens || task.input_text.split(' ');
    const hasAnswer = Array.isArray(userAnswer) ? userAnswer.length > 0 : userAnswer.trim().length > 0;

    useEffect(() => {
        setSelectedWords([]);
        setPosTags({});
    }, [task]);

    const renderTaskInstructions = () => {
        switch (task.task_type) {
            case 'tokenization':
                return "Select every token in the sentence.";
            case 'stopword_removal':
                return "Select the stopwords you would remove.";
            case 'pos_tagging':
                return "Assign a grammatical tag to each word.";
            case 'stemming':
                return "Enter one stem for each token, in order.";
            case 'lemmatization':
                return "Enter one lemma for each token, in order.";
            default:
                return "Complete the NLP task.";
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

        const taggedWords = words.map((word, index) => ({
            word,
            tag: newTags[index] || ''
        }));

        setUserAnswer(taggedWords);
    };

    const renderGameContent = () => {

        switch (task.task_type) {

            case 'tokenization':
                return (
                    <div className="tokenization-game">
                        <p className="control-label">Token sequence</p>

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

                        <p className="control-label">Tap the words to remove</p>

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

                const posOptions = task.available_pos_tags || [];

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
                    <div className="text-answer-game">
                        <p>Original tokens: {words.join(' ')}</p>
                        <p>Enter one {task.task_type === 'stemming' ? 'stem' : 'lemma'} for each token, separated by spaces.</p>
                        <input
                            type="text"
                            value={userAnswer}
                            onChange={(e) => setUserAnswer(e.target.value)}
                            placeholder={task.task_type === 'stemming' ? 'Example: cat run' : 'Example: child play'}
                        />
                    </div>
                );
        }
    };

    return (

        <div className="game-board">

            <div className="task-header">
                <div><p className="eyebrow">ACTIVE CHALLENGE</p><h3>{task.task_type.replace('_', ' ').toUpperCase()}</h3></div>
                <span className="task-step">01 <i>/ 01</i></span>
            </div>

            <div className="task-content">

                <div className="input-text">
                    <h4>Challenge text</h4>
                    <div className="text-display">{task.input_text}</div>
                </div>

                <div className="task-instructions">
                    <span className="instruction-dot" /><p>{renderTaskInstructions()}</p>
                </div>

                <div className="game-area">
                    {renderGameContent()}
                </div>

                <button
                    onClick={onSubmit}
                    disabled={loading || !hasAnswer}
                    className="submit-button"
                >
                    {loading ? "Checking..." : result ? "Submit again" : "Check answer"} <span>→</span>
                </button>

            </div>

            {result && (

                <div className={`result ${result.is_correct ? 'correct' : 'incorrect'}`}>

                    <h4>{result.is_correct ? "✓ Correct!" : "Not quite."}</h4>
                    <p className="result-xp">{result.is_correct ? `+${result.points_awarded} XP` : 'Keep working this concept'}</p>

                    {!result.is_correct && result.hint && (
                        <><p><strong>Correct answer:</strong> {Array.isArray(result.correct_answer) ? result.correct_answer.map(item => Array.isArray(item) ? item.join('/') : typeof item === 'object' ? `${item.word}/${item.tag}` : item).join(' ') : result.correct_answer}</p><p><strong>Hint:</strong> {result.hint}</p></>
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
