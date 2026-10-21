from sqlalchemy.orm import Session

from app.models.pull_request import PullRequest
from app.services.github_service import (
    get_pull_requests as get_github_pull_requests,
)


def create_pull_request(
    db: Session,
    repository_id: int,
    pr_number: int,
    author: str,
    status: str,
):
    pr = PullRequest(
        repository_id=repository_id,
        pr_number=pr_number,
        author=author,
        status=status,
        review_status="pending",
    )

    db.add(pr)
    db.commit()
    db.refresh(pr)

    return pr


def get_all_pull_requests(
    db: Session,
):
    return db.query(PullRequest).all()


get_pull_requests = get_all_pull_requests


def update_review_status(
    db: Session,
    pull_request_id: int,
    review_status: str,
):
    pr = (
        db.query(PullRequest)
        .filter(
            PullRequest.id == pull_request_id
        )
        .first()
    )

    if not pr:
        return None

    pr.review_status = review_status

    db.commit()
    db.refresh(pr)

    return pr


def sync_repository_pull_requests(
    db: Session,
    repository_id: int,
    owner: str,
    repo: str,
):
    github_prs = get_github_pull_requests(
        owner=owner,
        repo=repo,
    )

    prs_found = len(github_prs)
    prs_created = 0
    prs_skipped = 0

    for github_pr in github_prs:
        pr_number = github_pr["number"]

        existing_pr = (
            db.query(PullRequest)
            .filter(
                PullRequest.repository_id == repository_id,
                PullRequest.pr_number == pr_number,
            )
            .first()
        )

        if existing_pr:
            prs_skipped += 1
            continue

        new_pr = PullRequest(
            repository_id=repository_id,
            pr_number=pr_number,
            author=github_pr["user"]["login"],
            status=github_pr["state"],
            review_status="pending",
        )

        db.add(new_pr)
        prs_created += 1

    db.commit()

    return {
        "prs_found": prs_found,
        "prs_created": prs_created,
        "prs_skipped": prs_skipped,
    }