from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.repository import router as repository_router
from app.core.config import settings
from app.api.pull_request import router as pull_request_router
from app.api.review import router as review_router
from app.api.github import router as github_router
from app.api.webhook import router as webhook_router


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(repository_router)
app.include_router(pull_request_router)
app.include_router(review_router)
app.include_router(github_router)
app.include_router(webhook_router)


@app.get("/")
def root():
    return {
        "message": "AI Code Reviewer Running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }