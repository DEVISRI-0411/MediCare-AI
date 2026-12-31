
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Database imports
from app.database import Base, engine
from app import models

# Medication scheduler imports
from app.medication_scheduler import (
    start_medication_scheduler,
    stop_medication_scheduler
)

# Existing route imports
from app.routes.patients import router as patients_router
from app.routes.medical_reports import router as medical_reports_router
from app.routes.appointments import router as appointments_router
from app.routes.medical_history import router as medical_history_router
from app.routes.medication_reminders import router as medication_reminders_router
from app.routes.health_assistant import router as health_assistant_router
from app.routes.dashboard import router as dashboard_router
from app.routes.notifications import router as notifications_router


# Create database tables that do not already exist
Base.metadata.create_all(bind=engine)


# Manage application startup and shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):

    # Start medication reminder scheduler
    start_medication_scheduler()

    print("MediCare AI backend started successfully.")

    yield

    # Stop scheduler when backend shuts down
    stop_medication_scheduler()

    print("MediCare AI backend stopped.")


app = FastAPI(
    title="MediCare AI",
    description="AI-Powered Healthcare Management System",
    version="1.0.0",
    lifespan=lifespan
)


# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register Patient routes
app.include_router(patients_router)

# Register Medical Report routes
app.include_router(medical_reports_router)

# Register Appointment routes
app.include_router(appointments_router)

# Register Medical History routes
app.include_router(medical_history_router)

# Register Medication Reminder routes
app.include_router(medication_reminders_router)

# Register AI Health Assistant routes
app.include_router(health_assistant_router)

# Register Patient Dashboard routes
app.include_router(dashboard_router)

# Register Notifications routes
app.include_router(notifications_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to MediCare AI!",
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
