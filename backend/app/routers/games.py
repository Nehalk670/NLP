from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app import models, database, nlp_processor, ai_agent, gamification
from app.routers.auth import get_current_user
from pydantic import BaseModel
from typing import Any
from datetime import datetime

router = APIRouter()

class GameTask(BaseModel):
    task_type: str  # tokenization, stopword_removal, pos_tagging, stemming, lemmatization
    input_text: str
    tokens: list[str]
    available_pos_tags: list[str] = []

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

    if not request.input_text.strip():
        raise HTTPException(status_code=400, detail="Input text cannot be empty")

    tokens = nlp_proc.tokenize(request.input_text)
    available_pos_tags = []
    if request.task_type == "pos_tagging":
        available_pos_tags = sorted({tag for _, tag in nlp_proc.pos_tagging(tokens)})

    return GameTask(
        task_type=request.task_type,
        input_text=request.input_text,
        tokens=tokens,
        available_pos_tags=available_pos_tags,
    )

@router.post("/submit_answer", response_model=GameResult)
def submit_answer(
    answer: GameAnswer,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user),
):
    if answer.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User mismatch")

    level_mapping = {
        "tokenization": 1,
        "stopword_removal": 2,
        "pos_tagging": 3,
        "stemming": 4,
        "lemmatization": 5,
    }
    level_number = level_mapping.get(answer.task_type)
    if not level_number:
        raise HTTPException(status_code=400, detail="Invalid task type")

    progress = db.query(models.UserProgress).filter(
        models.UserProgress.user_id == current_user.id,
        models.UserProgress.level_number == level_number,
    ).first()
    if not progress:
        raise HTTPException(status_code=409, detail="User progress is not initialized")
    if not progress.is_unlocked:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Level is locked")

    correct_answer = nlp_proc.process_text(answer.input_text, answer.task_type)
    is_correct = nlp_proc.validate_answer(answer.user_answer, correct_answer, answer.task_type)

    first_completion = is_correct and not progress.is_completed
    points = 30 if first_completion else 0
    
    hint = ai.get_hint_with_answer(answer.task_type, correct_answer) if not is_correct else ""
    explanation = ai.explain_concept(answer.task_type)

    progress.attempts += 1
    if first_completion:
        progress.is_completed = True
        progress.completed_at = datetime.utcnow()
        progress.best_score = max(progress.best_score, points)

        next_progress = db.query(models.UserProgress).filter(
            models.UserProgress.user_id == current_user.id,
            models.UserProgress.level_number == level_number + 1,
        ).first()
        if next_progress:
            next_progress.is_unlocked = True
            next_progress.unlocked_at = datetime.utcnow()

    current_user.points += points
    gamification.record_activity(current_user)
    completed_levels = db.query(models.UserProgress).filter(
        models.UserProgress.user_id == current_user.id,
        models.UserProgress.is_completed.is_(True),
    ).count()
    gamification.update_level(current_user, completed_levels)
    
    # Save game session
    game_session = models.GameSession(
        user_id=current_user.id,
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
def initialize_user_progress(
    user_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user),
):
    if user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User mismatch")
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
def get_user_progress(
    user_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user),
):
    if user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User mismatch")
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
def unlock_next_level(
    user_id: int,
    completed_level: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user),
):
    if user_id != current_user.id or completed_level not in range(1, 6):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid progress request")
    # Mark current level as completed
    current_progress = db.query(models.UserProgress).filter(
        models.UserProgress.user_id == user_id,
        models.UserProgress.level_number == completed_level
    ).first()

    if not current_progress or not current_progress.is_unlocked:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Level is not unlocked")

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