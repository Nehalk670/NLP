from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import models, database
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
def get_user_profile(username: str, db: Session = Depends(database.get_db)):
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
def update_streak(username: str, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Simple streak update - in real implementation, check last login date
    user.streak += 1
    db.commit()
    return {"streak": user.streak}