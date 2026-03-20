# NLP Gamification Learning Platform

A web-based educational platform that teaches Natural Language Processing concepts through interactive mini-games.

## Features

- **Interactive NLP Games**: Learn tokenization, stopword removal, POS tagging, stemming, and lemmatization through gameplay
- **Gamification Elements**: Points system, levels, daily streaks, badges, and leaderboard
- **AI Robot Assistant**: Provides hints, explanations, and answers NLP questions
- **User Authentication**: Register and login to track progress
- **Multiple Themes**: Light, dark, and neon cyber themes
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Backend
- **Python** with **FastAPI**
- **SQLAlchemy** for database ORM
- **SQLite** database
- **NLTK** for NLP processing
- **JWT** for authentication

### Frontend
- **React** for UI components
- **Axios** for API calls
- **CSS** for styling

## Project Structure

```
nlp-gamification-platform/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app
│   │   ├── models.py            # Database models
│   │   ├── database.py          # Database connection
│   │   ├── nlp_processor.py     # NLP processing logic
│   │   ├── ai_agent.py          # AI assistant logic
│   │   └── routers/
│   │       ├── auth.py          # Authentication endpoints
│   │       ├── games.py         # Game logic endpoints
│   │       └── users.py         # User management endpoints
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── RobotAssistant.js
│   │   │   ├── GameBoard.js
│   │   │   └── Leaderboard.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Game.js
│   │   │   └── Profile.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── styles/
│   │       ├── App.css
│   │       └── index.css
│   └── package.json
├── database/
│   └── nlp_game.db
├── .gitignore
├── README.md
└── .github/
    └── copilot-instructions.md
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Download NLTK data:
   ```python
   import nltk
   nltk.download('punkt')
   nltk.download('stopwords')
   nltk.download('wordnet')
   nltk.download('averaged_perceptron_tagger')
   ```

4. Run the backend server:
   ```bash
   PYTHONPATH=. uvicorn app.main:app --reload
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/token` - Login and get access token

### Games
- `POST /games/generate_task` - Generate a new NLP task
- `POST /games/submit_answer` - Submit answer and get result
- `GET /games/leaderboard` - Get leaderboard
- `GET /games/ai_help` - Get AI assistance

### Users
- `GET /users/profile/{username}` - Get user profile
- `PUT /users/update_streak/{username}` - Update user streak

## Game Flow

1. User registers/logs in
2. User selects a level or starts a game
3. System generates an NLP task with input text
4. User completes the task (e.g., tokenizes text, removes stopwords)
5. System validates the answer using NLP libraries
6. Points are awarded, streaks updated
7. AI robot provides feedback and hints
8. Leaderboard and badges are updated

## Database Schema

### Users Table
- id (Primary Key)
- username (Unique)
- email (Unique)
- hashed_password
- points (Default: 0)
- level (Default: "Beginner")
- streak (Default: 0)
- last_login
- created_at

### Badges Table
- id (Primary Key)
- user_id (Foreign Key)
- name
- description
- earned_at

### Game Sessions Table
- id (Primary Key)
- user_id (Foreign Key)
- task_type
- input_text
- user_answer
- correct_answer
- is_correct
- points_awarded
- created_at

## AI Agent Logic

The AI agent provides:
- Hints for incorrect answers
- Explanations of NLP concepts
- Motivational messages
- Answers to basic NLP questions

Current implementation uses rule-based responses. Can be upgraded with LLM APIs.

## Future Enhancements

- Sentiment analysis games
- Named Entity Recognition tasks
- Topic modeling challenges
- Multiplayer mode
- Personalized learning paths
- Advanced AI agent with LLM integration

## Running the Project

Both backend and frontend servers should be running simultaneously:

- Backend: http://localhost:8000
- Frontend: http://localhost:3000

Open http://localhost:3000 in your browser to access the application.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.