import React, { useState } from 'react';
import api from '../api';

function RobotAssistant() {
    const [question, setQuestion] = useState('');
    const [response, setResponse] = useState('');
    const [isVisible, setIsVisible] = useState(false);
    const [loading, setLoading] = useState(false);

    const askQuestion = async () => {
        if (!question.trim()) return;
        setLoading(true);
        try {
            const res = await api.get('/games/ai_help', { params: { question } });
            setResponse(res.data.response);
        } catch (error) {
            setResponse('Sorry, I couldn\'t understand that. Try asking about NLP concepts!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`robot-assistant ${isVisible ? 'visible' : 'hidden'}`}>
            {isVisible ? (
                <div className="robot-content">
                    <div className="robot-header"><span><i className="tutor-spark">✦</i> NLP Tutor</span><button onClick={() => setIsVisible(false)} aria-label="Close tutor">×</button></div>
                    <div className="tutor-body"><p>Ask me about tokenization, POS tagging, stemming, or other NLP concepts.</p>
                        <div className="tutor-input"><input type="text" value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askQuestion()} placeholder="Ask a concept question..." /><button onClick={askQuestion} disabled={loading}>{loading ? '...' : 'Ask'}</button></div>
                    </div>

                    {response && (
                        <div className="robot-response"><span>Response</span><p>{response}</p></div>
                    )}
                </div>
            ) : <button className="tutor-launcher" onClick={() => setIsVisible(true)} aria-label="Open NLP Tutor"><span className="tutor-spark">✦</span><span>NLP Tutor</span></button>}
        </div>
    );
}

export default RobotAssistant;