from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from database import init_db
from routers import auth, upload, tickets, messages


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Mini Helpdesk Ticketing", lifespan=lifespan)

app.include_router(auth.router)
app.include_router(upload.router)
app.include_router(tickets.router)
app.include_router(messages.router)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
