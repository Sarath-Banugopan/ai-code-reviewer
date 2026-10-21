import app.models.repository
import app.models.pull_request
import app.models.review

from app.database.dependencies import SessionLocal

from app.services.github_service import (
    get_pull_request_files,
)

from app.services.ai_review_service import (
    review_patch,
    save_review_findings,
)

db = SessionLocal()

files = get_pull_request_files(
    "microsoft",
    "vscode",
    319625,
)

patch = files[0].get("patch")

findings = review_patch(
    patch=patch
)

saved_reviews = save_review_findings(
    db=db,
    pull_request_id=2,
    findings=findings,
)

print("Saved Reviews:", len(saved_reviews))

for review in saved_reviews:
    print(
        review.id,
        review.severity,
        review.issue,
    )

db.close()