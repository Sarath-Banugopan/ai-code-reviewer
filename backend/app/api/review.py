from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, HTTPException

from app.database.dependencies import get_db
from app.services import review_service

from app.schemas.review_generation import (
    ReviewGenerationRequest,
)

from app.services.ai_review_service import (
    generate_review_for_pr,
)

from app.schemas.review_summary import (
    ReviewSummaryResponse,
)

from app.schemas.review import (
    ReviewCreate,
    ReviewResponse,
)

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"],
)


@router.post(
    "",
    response_model=ReviewResponse,
)
def create_review(
    review: ReviewCreate,
    db: Session = Depends(get_db),
):
    return review_service.create_review(
        db=db,
        pull_request_id=review.pull_request_id,
        severity=review.severity,
        issue=review.issue,
        recommendation=review.recommendation,
    )


@router.get(
    "",
    response_model=list[ReviewResponse],
)
def get_reviews(
    db: Session = Depends(get_db),
):
    return review_service.get_reviews(
        db=db
    )

@router.post("/generate")
def generate_review(
    request: ReviewGenerationRequest,
    db: Session = Depends(get_db),
):
    try:
        reviews_created = generate_review_for_pr(
            db=db,
            owner=request.owner,
            repo=request.repo,
            pr_number=request.pr_number,
            pull_request_id=request.pull_request_id,
        )

        if reviews_created == 0:
            return {
                "message": "Reviews already exist",
                "reviews_created": 0,
            }

        return {
            "message": "Review generated successfully",
            "reviews_created": reviews_created,
        }

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e),
        )

@router.get(
    "/pull-request/{pull_request_id}",
    response_model=list[ReviewResponse],
)
def get_reviews_for_pull_request(
    pull_request_id: int,
    db: Session = Depends(get_db),
):
    return review_service.get_reviews_by_pull_request(
        db=db,
        pull_request_id=pull_request_id,
    )

@router.get(
    "/pull-request/{pull_request_id}/summary",
    response_model=ReviewSummaryResponse,
)
def get_review_summary(
    pull_request_id: int,
    db: Session = Depends(get_db),
):
    return review_service.get_review_summary(
        db=db,
        pull_request_id=pull_request_id,
    )