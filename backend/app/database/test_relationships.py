from app.database.database import SessionLocal

from app.models.repository import Repository
from app.models.pull_request import PullRequest
from app.models.review import Review

db = SessionLocal()

repo = db.query(Repository).first()

print(f"Repository: {repo.name}")

for pr in repo.pull_requests:
    print(f"PR #{pr.pr_number}")

    for review in pr.reviews:
        print(f"  - {review.severity}: {review.issue}")