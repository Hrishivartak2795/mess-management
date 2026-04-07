from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base

from app.models import user
from app.models import meal_preference
from app.models import weekly_menu
from app.models import meal_feedback
from app.models import inventory
from app.models import notification

from app.routes import user          as user_route
from app.routes import meal_preference as meal_route
from app.routes import weekly_menu   as menu_route
from app.routes import meal_feedback as feedback_route
from app.routes import inventory     as inventory_route
from app.routes import notifications as notif_route
from app.routes import reports       as reports_route

app = FastAPI(title="Smart Mess Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(user_route.router)
app.include_router(meal_route.router)
app.include_router(menu_route.router)
app.include_router(feedback_route.router)
app.include_router(inventory_route.router)
app.include_router(notif_route.router)
app.include_router(reports_route.router)

@app.get("/")
def root():
    return {"message": "Smart Mess Backend Running"}
