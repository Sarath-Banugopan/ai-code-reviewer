from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.services import pull_request_service

from app.schemas.pull_request import (
    PullRequestCreate,
    PullRequestResponse,
)
from app.services.ai_review_service import (
    review_pull_request_by_id,
)

router = APIRouter(
    prefix="/pull-requests",
    tags=["Pull Requests"],
)


@router.post(
    "",
    response_model=PullRequestResponse,
)
def create_pull_request(
    pull_request: PullRequestCreate,
    db: Session = Depends(get_db),
):
    return pull_request_service.create_pull_request(
        db=db,
        repository_id=pull_request.repository_id,
        pr_number=pull_request.pr_number,
        author=pull_request.author,
        status=pull_request.status,
    )


@router.get(
    "",
    response_model=list[PullRequestResponse],
)
def get_pull_requests(
    db: Session = Depends(get_db),
):
    return pull_request_service.get_pull_requests(
        db=db
    )

@router.post(
    "/{pull_request_id}/review",
)
def review_pull_request(
    pull_request_id: int,
    db: Session = Depends(get_db),
):
    return review_pull_request_by_id(
        db=db,
        pull_request_id=pull_request_id,
    )