import json

from app.services import review_service
from app.services import pull_request_service
from app.providers.gemini_provider import GeminiProvider
from app.services.github_service import get_pull_request_files
from app.models.pull_request import PullRequest
from app.models.repository import Repository

provider = GeminiProvider()


def review_patch(
    patch: str,
):
    response = provider.review_code(
        patch=patch
    )

    response = response.strip()

    if response.startswith("```json"):
        response = response.replace("```json", "", 1)

    if response.endswith("```"):
        response = response[:-3]

    response = response.strip()

    return json.loads(response)




def save_review_findings(
    db,
    pull_request_id: int,
    findings: list,
):
    reviews = []

    for finding in findings:
        review = review_service.create_review(
            db=db,
            pull_request_id=pull_request_id,
            severity=finding["severity"],
            issue=finding["issue"],
            recommendation=finding["recommendation"],
        )

        reviews.append(review)

    return reviews

def generate_review_for_pr(
    db,
    owner: str,
    repo: str,
    pr_number: int,
    pull_request_id: int,
):
    existing_reviews = (
        review_service.get_reviews_by_pull_request(
            db=db,
            pull_request_id=pull_request_id,
        )
    )

    if existing_reviews:
        pull_request_service.update_review_status(
            db=db,
            pull_request_id=pull_request_id,
            review_status="reviewed",
        )

        return 0

    try:
        files = get_pull_request_files(
            owner=owner,
            repo=repo,
            pr_number=pr_number,
        )
    except Exception:
        pull_request_service.update_review_status(
            db=db,
            pull_request_id=pull_request_id,
            review_status="failed",
        )

        raise

    reviews_created = 0

    for file in files:
        patch = file.get("patch")

        if not patch:
            continue

        try:
            findings = review_patch(
                patch=patch
            )
        except Exception:
            pull_request_service.update_review_status(
                db=db,
                pull_request_id=pull_request_id,
                review_status="failed",
            )

            raise

        saved_reviews = save_review_findings(
            db=db,
            pull_request_id=pull_request_id,
            findings=findings,
        )

        reviews_created += len(saved_reviews)

    if reviews_created > 0:
        pull_request_service.update_review_status(
            db=db,
            pull_request_id=pull_request_id,
            review_status="reviewed",
        )
    return reviews_created

def review_pull_request_by_id(
    db,
    pull_request_id: int,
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

    repository = (
        db.query(Repository)
        .filter(
            Repository.id == pr.repository_id
        )
        .first()
    )

    if not repository:
        return None

    reviews_created = generate_review_for_pr(
        db=db,
        owner=repository.owner,
        repo=repository.name,
        pr_number=pr.pr_number,
        pull_request_id=pr.id,
    )

    return {
        "pull_request_id": pull_request_id,
        "reviews_created": reviews_created,
    }