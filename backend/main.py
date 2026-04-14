from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from prometheus_fastapi_instrumentator import Instrumentator
import models
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)
app = FastAPI()
app.add_middleware(
    CORSMiddleware, 
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

Instrumentator().instrument(app).expose(app)

class TaskCreateRequest(BaseModel):
    title: str
    description: Optional[str] = None
    
class TaskUpdateRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None    
    
@app.post("/tasks/")
def get_all_tasks(db: Session = Depends(get_db)):
    return db.query(models.Task).all()

@app.post("/tasks")
def create_task(task_data: TaskCreateRequest, db: Session = Depends(get_db)):
    new_task = models.Task(
        title = task_data.title, 
        description = task_data.description
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task

@app.put("/tasks/{task_id}")
def update_task(task_id: int, task_data: TaskUpdateRequest, db: Session = Depends(get_db)):
    existing_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not existing_task:
        raise HTTPException(status_code=404, detail="Task not found")
    if task_data.title is not None:
        existing_task.title = task_data.title
    if task_data.description is not None:
        existing_task.description = task_data.description
    if task_data.is_completed is not None:
        existing_task.is_completed = task_data.is_completed
    db.commit()
    db.refresh(existing_task)
    return existing_task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    existing_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not existing_task:
        raise HTTPException(status_code = 404, detail = "Task not found")
    db.delete(existing_task)
    db.commit()
    return {"message": "Task deleted successfully"}

