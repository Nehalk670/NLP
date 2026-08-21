# NLP Gamification Learning Platform

A web-based educational platform that teaches Natural Language Processing concepts through interactive mini-games.

## Features

- **Interactive NLP Games**: Learn tokenization, stopword removal, POS tagging, stemming, and lemmatization through gameplay
- **Gamification Elements**: Points system, level unlocking, progress, streaks, and leaderboard
- **NLP Robot Assistant**: Rule-based hints, explanations, and answers to common NLP questions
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
│   ├── requirements.txt
│   └── tests/                  # Stage 1 backend tests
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

4. Set up the required NLTK resources once:
   ```bash
   python -m app.setup_nltk
   ```

5. Run the backend server from the `backend` directory:
   ```bash
   python -m uvicorn app.main:app --reload
   ```

The SQLite database defaults to `database/nlp_game.db` relative to the repository. Set `DATABASE_PATH` or `DATABASE_URL` to use another local database. Set `SECRET_KEY` in the environment for deployments.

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
- `POST /games/initialize_progress` - Initialize a user's five level records
- `GET /games/user_progress/{user_id}` - Get the authenticated user's progress
- `GET /games/ai_help` - Get rule-based NLP assistance

### Users
- `GET /users/profile/{username}` - Get user profile
- `PUT /users/update_streak/{username}` - Update user streak

## Game Flow

1. User registers/logs in
2. User selects a level or starts a game
3. System generates an NLP task with input text
4. User completes the task (e.g., tokenizes text, removes stopwords)
5. System validates the answer using NLP libraries
6. The first correct completion awards 30 points and unlocks the next level
7. Activity updates the date-aware streak
8. Leaderboard and profile data are updated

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

### User Progress Table
- user_id
- level_number and task_type
- is_unlocked and is_completed
- best_score and attempts

## AI Agent Logic

The rule-based assistant provides:
- Hints for incorrect answers
- Explanations of NLP concepts
- Motivational messages
- Answers to basic NLP questions

It does not call an external LLM or API.

## Architecture

```mermaid
flowchart LR
   Browser[React frontend] -->|Axios JSON + Bearer JWT| API[FastAPI backend]
   API --> Auth[Authentication router]
   API --> Games[Games and NLP router]
   API --> Users[Users and profile router]
   Games --> NLTK[NLTK processor]
   Auth --> DB[(SQLite database)]
   Games --> DB
   Users --> DB
```

The frontend uses `REACT_APP_API_URL` when provided and otherwise calls `http://localhost:8000`. The backend creates the SQLite tables at startup and requires the NLTK resources installed by `python -m app.setup_nltk`.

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

## Tests

Run the backend tests from the repository root:

```bash
python -m unittest discover -s backend/tests -v
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request
