from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, database, nlp_processor, ai_agent
from pydantic import BaseModel
from typing import List, Any
from datetime import datetime

router = APIRouter()

class GameTask(BaseModel):
    task_type: str  # tokenization, stopword_removal, pos_tagging, stemming, lemmatization
    input_text: str
    tokens: list[str]

class GameAnswer(BaseModel):
    user_id: int
    task_type: str
    input_text: str
    user_answer: Any  # Can be list or dict depending on task

class GameResult(BaseModel):
    is_correct: bool
    points_awarded: int
    hint: str
    explanation: str
    correct_answer: Any  # Include correct answer in response

nlp_proc = nlp_processor.NLPProcessor()
ai = ai_agent.AIAgent()

class GenerateTaskRequest(BaseModel):
    task_type: str
    input_text: str = "The quick brown fox jumps over the lazy dog"

@router.post("/generate_task", response_model=GameTask)
def generate_task(request: GenerateTaskRequest):

    if request.task_type not in [
        "tokenization",
        "stopword_removal",
        "pos_tagging",
        "stemming",
        "lemmatization"
    ]:
        raise HTTPException(status_code=400, detail="Invalid task type")

    tokens = nlp_proc.tokenize(request.input_text)

    return GameTask(
        task_type=request.task_type,
        input_text=request.input_text,
        tokens=tokens
    )

@router.post("/submit_answer", response_model=GameResult)
def submit_answer(answer: GameAnswer, db: Session = Depends(database.get_db)):
    correct_answer = nlp_proc.process_text(answer.input_text, answer.task_type)
    is_correct = nlp_proc.validate_answer(answer.user_answer, correct_answer, answer.task_type)
    
    points = 10 if is_correct else 0
    if is_correct:
        points += 20  # Bonus for perfect completion
    
    hint = ai.get_hint_with_answer(answer.task_type, correct_answer) if not is_correct else ""
    explanation = ai.explain_concept(answer.task_type)
    
    # Update user progress
    level_mapping = {
        "tokenization": 1,
        "stopword_removal": 2,
        "pos_tagging": 3,
        "stemming": 4,
        "lemmatization": 5
    }
    
    level_number = level_mapping.get(answer.task_type)
    if level_number:
        progress = db.query(models.UserProgress).filter(
            models.UserProgress.user_id == answer.user_id,
            models.UserProgress.level_number == level_number
        ).first()
        
        if progress:
            progress.attempts += 1
            if is_correct and points > progress.best_score:
                progress.best_score = points
                # If this is the first time completing the level, unlock next level
                if not progress.is_completed:
                    progress.is_completed = True
                    progress.completed_at = datetime.utcnow()
                    
                    # Unlock next level
                    next_level = level_number + 1
                    next_progress = db.query(models.UserProgress).filter(
                        models.UserProgress.user_id == answer.user_id,
                        models.UserProgress.level_number == next_level
                    ).first()
                    
                    if next_progress:
                        next_progress.is_unlocked = True
                        next_progress.unlocked_at = datetime.utcnow()
    
    # Update user points
    user = db.query(models.User).filter(models.User.id == answer.user_id).first()
    if user:
        user.points += points
    
    # Save game session
    game_session = models.GameSession(
        user_id=answer.user_id,
        task_type=answer.task_type,
        input_text=answer.input_text,
        user_answer=str(answer.user_answer),
        correct_answer=str(correct_answer),
        is_correct=is_correct,
        points_awarded=points
    )
    db.add(game_session)
    db.commit()
    
    return GameResult(
        is_correct=is_correct,
        points_awarded=points,
        hint=hint,
        explanation=explanation,
        correct_answer=correct_answer
    )

@router.get("/leaderboard")
def get_leaderboard(db: Session = Depends(database.get_db)):
    users = db.query(models.User).order_by(models.User.points.desc()).limit(10).all()
    return [{"username": u.username, "points": u.points, "level": u.level} for u in users]

@router.post("/initialize_progress")
def initialize_user_progress(user_id: int, db: Session = Depends(database.get_db)):
    # Check if progress already exists
    existing_progress = db.query(models.UserProgress).filter(models.UserProgress.user_id == user_id).all()
    if existing_progress:
        return {"message": "Progress already initialized"}

    # Create progress for all 5 levels
    levels = [
        {"level_number": 1, "task_type": "tokenization", "is_unlocked": True},  # Level 1 starts unlocked
        {"level_number": 2, "task_type": "stopword_removal", "is_unlocked": False},
        {"level_number": 3, "task_type": "pos_tagging", "is_unlocked": False},
        {"level_number": 4, "task_type": "stemming", "is_unlocked": False},
        {"level_number": 5, "task_type": "lemmatization", "is_unlocked": False},
    ]

    for level in levels:
        progress = models.UserProgress(
            user_id=user_id,
            level_number=level["level_number"],
            task_type=level["task_type"],
            is_unlocked=level["is_unlocked"]
        )
        db.add(progress)

    db.commit()
    return {"message": "Progress initialized successfully"}

@router.get("/user_progress/{user_id}")
def get_user_progress(user_id: int, db: Session = Depends(database.get_db)):
    progress = db.query(models.UserProgress).filter(models.UserProgress.user_id == user_id).all()
    return [
        {
            "level_number": p.level_number,
            "task_type": p.task_type,
            "is_unlocked": p.is_unlocked,
            "is_completed": p.is_completed,
            "best_score": p.best_score,
            "attempts": p.attempts
        } for p in progress
    ]

@router.post("/unlock_next_level")
def unlock_next_level(user_id: int, completed_level: int, db: Session = Depends(database.get_db)):
    # Mark current level as completed
    current_progress = db.query(models.UserProgress).filter(
        models.UserProgress.user_id == user_id,
        models.UserProgress.level_number == completed_level
    ).first()

    if current_progress:
        current_progress.is_completed = True
        current_progress.completed_at = datetime.utcnow()

    # Unlock next level if exists
    next_level = completed_level + 1
    next_progress = db.query(models.UserProgress).filter(
        models.UserProgress.user_id == user_id,
        models.UserProgress.level_number == next_level
    ).first()

    if next_progress:
        next_progress.is_unlocked = True
        next_progress.unlocked_at = datetime.utcnow()

    db.commit()
    return {"message": f"Level {completed_level} completed, level {next_level} unlocked"}

@router.get("/ai_help")
def get_ai_help(question: str):
    return {"response": ai.answer_question(question)}