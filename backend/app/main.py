# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine
from app import models
from app.routers import auth
from app.routers import admin
from app.routers import templates
from app.routers import campaigns
from app.routers import analytics
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Mass Comm Platform API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(templates.router)
app.include_router(campaigns.router)
app.include_router(analytics.router)
@app.get("/")
def health_check():
    return {"status": "success", "message": "API is running and connected!"}

