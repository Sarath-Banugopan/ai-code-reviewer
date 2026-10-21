from sqlalchemy.orm import Session

from app.models.review import Review

from app.models.pull_request import PullRequest 

def create_review(
    db: Session,
    pull_request_id: int,
    severity: str,
    issue: str,
    recommendation: str,
):
    review = Review(
        pull_request_id=pull_request_id,
        severity=severity,
        issue=issue,
        recommendation=recommendation,
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return review


def get_reviews(
    db: Session,
):
    return db.query(Review).all()

def get_reviews_by_pull_request(
    db: Session,
    pull_request_id: int,
):
    return (
        db.query(Review)
        .filter(
            Review.pull_request_id == pull_request_id
        )
        .all()
    )

def get_reviews_by_pull_request(
    db: Session,
    pull_request_id: int,
):
    return (
        db.query(Review)
        .filter(
            Review.pull_request_id == pull_request_id
        )
        .all()
    )

def get_review_summary(
    db: Session,
    pull_request_id: int,
):
    reviews = (
        db.query(Review)
        .filter(
            Review.pull_request_id == pull_request_id
        )
        .all()
    )

    summary = {
        "total": len(reviews),
        "critical": 0,
        "high": 0,
        "medium": 0,
        "low": 0,
    }

    for review in reviews:
        severity = review.severity.lower()

        if severity in summary:
            summary[severity] += 1

    if summary["critical"] > 0:
        risk_score = "CRITICAL"
    elif summary["high"] > 0:
        risk_score = "HIGH"
    elif summary["medium"] > 0:
        risk_score = "MEDIUM"
    else:
        risk_score = "LOW"

    summary["risk_score"] = risk_score

    return summary

def get_repository_health_score(
    db: Session,
    repository_id: int,
):
    pull_requests = (
        db.query(PullRequest)
        .filter(
            PullRequest.repository_id == repository_id
        )
        .all()
    )

    score = 100

    for pr in pull_requests:
        reviews = (
            db.query(Review)
            .filter(
                Review.pull_request_id == pr.id
            )
            .all()
        )

        for review in reviews:
            severity = review.severity.lower()

            if severity == "critical":
                score -= 20

            elif severity == "high":
                score -= 10

            elif severity == "medium":
                score -= 5

            elif severity == "low":
                score -= 1

    score = max(score, 0)

    return {
        "repository_id": repository_id,
        "health_score": score,
    }