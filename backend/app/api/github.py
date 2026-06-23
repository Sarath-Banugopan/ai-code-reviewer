from app.schemas.github import GitHubUserResponse
from fastapi import APIRouter

from app.services.github_service import (
    get_repository,
    get_my_repositories,
    get_current_user,
    get_repository_pull_requests,
)

from app.schemas.github import (
    GitHubUserResponse,
    GitHubPullRequestResponse,
)

from sqlalchemy.orm import Session
from fastapi import Depends

from app.database.dependencies import get_db
from app.schemas.github_sync import GitHubSyncResponse
from app.services import pull_request_service

router = APIRouter(
    prefix="/github",
    tags=["GitHub"],
)


@router.get(
    "/repository/{owner}/{repo}"
)
def github_repository(
    owner: str,
    repo: str,
):
    return get_repository(
        owner=owner,
        repo=repo,
    )

@router.get("/repositories")
def github_repositories():
    return get_my_repositories()    

@router.get(
    "/me",
    response_model=GitHubUserResponse,
)
def github_me():
    return get_current_user()

@router.get(
    "/repository/{owner}/{repo}/pulls",
    response_model=list[GitHubPullRequestResponse],
)
def github_pull_requests(
    owner: str,
    repo: str,
):
    return get_repository_pull_requests(
        owner=owner,
        repo=repo,
    )

@router.post(
    "/repository/{owner}/{repo}/sync",
    response_model=GitHubSyncResponse,
)
def sync_repository(
    owner: str,
    repo: str,
    repository_id: int,
    db: Session = Depends(get_db),
):
    return pull_request_service.sync_repository_pull_requests(
        db=db,
        repository_id=repository_id,
        owner=owner,
        repo=repo,
    )