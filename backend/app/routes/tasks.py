from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app import models
from app.ai_scorer import score_task

router = APIRouter()

class TaskCreate(BaseModel):
    title: str
    owner_id: int

class TaskOut(BaseModel):
    id: int
    title: str
    completed: bool
    xp_reward: int

    class Config:
        from_attributes = True

def calc_level(xp: int) -> int:
    return 1 + xp // 100

@router.get("/", response_model=list[TaskOut])
def get_tasks(owner_id: int, db: Session = Depends(get_db)):
    return db.query(models.Task).filter(models.Task.owner_id == owner_id).all()

@router.post("/", response_model=TaskOut)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    xp_reward = score_task(task.title)
    db_task = models.Task(title=task.title, owner_id=task.owner_id, xp_reward=xp_reward)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@router.patch("/{task_id}/complete")
def complete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.completed:
        raise HTTPException(status_code=400, detail="Task already completed")

    task.completed = True
    user = db.query(models.User).filter(models.User.id == task.owner_id).first()

    if user:
        user.xp += task.xp_reward
        user.level = calc_level(user.xp)

    db.commit()
    return {"message": "Task completed", "xp": user.xp, "level": user.level, "streak": user.streak}

@router.patch("/{task_id}/restore")
def restore_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if not task.completed:
        raise HTTPException(status_code=400, detail="Task not completed")

    task.completed = False
    user = db.query(models.User).filter(models.User.id == task.owner_id).first()
    if user:
        user.xp = max(0, user.xp - task.xp_reward)
        user.level = calc_level(user.xp)

    db.commit()
    return {"message": "Task restored", "xp": user.xp, "level": user.level, "streak": user.streak}

@router.delete("/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    return {"message": "Task deleted"}
