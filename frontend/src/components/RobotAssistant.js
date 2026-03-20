import React, { useState } from 'react';
import axios from 'axios';

function RobotAssistant() {
    const [question, setQuestion] = useState('');
    const [response, setResponse] = useState('');
    const [isVisible, setIsVisible] = useState(true);

    const askQuestion = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/games/ai_help?question=${question}`);
            setResponse(res.data.response);
        } catch (error) {
            setResponse('Sorry, I couldn\'t understand that. Try asking about NLP concepts!');
        }
    };

    return (
        <div className={`robot-assistant ${isVisible ? 'visible' : 'hidden'}`}>
            <div className="robot-header">
                <span>🤖 NLP Bot</span>
                <button onClick={() => setIsVisible(!isVisible)}>Toggle</button>
            </div>

            {isVisible && (
                <div className="robot-content">
                    <p>Hello! I'm here to help you learn NLP. Ask me anything!</p>

                    <input
                        type="text"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask about NLP..."
                    />
                    <button onClick={askQuestion}>Ask</button>

                    {response && (
                        <div className="robot-response">
                            <p>{response}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default RobotAssistant;