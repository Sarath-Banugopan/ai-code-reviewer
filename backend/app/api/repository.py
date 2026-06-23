from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.models.pull_request import PullRequest
from app.models.review import Review
from app.services import repository_service

from app.database.dependencies import get_db
from app.models.repository import Repository
from app.schemas.repository import (
    RepositoryCreate,
    RepositoryResponse,
)
from app.schemas.repository_health import (
    RepositoryHealthResponse,
)

from app.services import review_service


router = APIRouter(
    prefix="/repositories",
    tags=["Repositories"],
)


@router.post(
    "",
    response_model=RepositoryResponse,
)
def create_repository(
    repository: RepositoryCreate,
    db: Session = Depends(get_db),
):
    return repository_service.create_repository(
        db=db,
        name=repository.name,
        owner=repository.owner,
    )

@router.get(
    "",
    response_model=list[RepositoryResponse],
)
def get_repositories(
    db: Session = Depends(get_db),
):
    return repository_service.get_repositories(
        db=db
    )

@router.get(
    "/{repository_id}/health",
    response_model=RepositoryHealthResponse,
)
def get_repository_health(
    repository_id: int,
    db: Session = Depends(get_db),
):
    return review_service.get_repository_health_score(
        db=db,
        repository_id=repository_id,
    )