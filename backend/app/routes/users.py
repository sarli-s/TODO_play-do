from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date
from app.database import get_db
from app import models

router = APIRouter()

class UserCreate(BaseModel):
    username: str

class UserOut(BaseModel):
    id: int
    username: str
    xp: int
    level: int
    streak: int

    class Config:
        from_attributes = True

@router.post("/", response_model=UserOut)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.username == user.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already taken")
    db_user = models.User(username=user.username)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    today = date.today()
    if user.last_login != today:
        yesterday = date.fromordinal(today.toordinal() - 1)
        user.streak = (user.streak + 1) if user.last_login == yesterday else 1
        user.last_login = today
        db.commit()
        db.refresh(user)

    return user
