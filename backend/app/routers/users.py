from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, database, gamification
from app.routers.auth import get_current_user
from pydantic import BaseModel
from typing import List

router = APIRouter()

class UserProfile(BaseModel):
    username: str
    points: int
    level: str
    streak: int
    badges: List[str]

@router.get("/profile/{username}", response_model=UserProfile)
def get_user_profile(
    username: str,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user),
):
    if username != current_user.username:
        raise HTTPException(status_code=403, detail="User mismatch")
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    badges = [badge.name for badge in user.badges]
    
    return UserProfile(
        username=user.username,
        points=user.points,
        level=user.level,
        streak=user.streak,
        badges=badges
    )

@router.put("/update_streak/{username}")
def update_streak(
    username: str,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user),
):
    if username != current_user.username:
        raise HTTPException(status_code=403, detail="User mismatch")
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    gamification.record_activity(user)
    db.commit()
    return {"streak": user.streak}