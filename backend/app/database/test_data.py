from app.database.database import SessionLocal

from app.models.repository import Repository
from app.models.pull_request import PullRequest
from app.models.review import Review


db = SessionLocal()

repo = Repository(
    name="ai-code-reviewer",
    owner="Aventure"
)

db.add(repo)
db.commit()
db.refresh(repo)

pr = PullRequest(
    repository_id=repo.id,
    pr_number=42,
    author="Aventure",
    status="open"
)

db.add(pr)
db.commit()
db.refresh(pr)

review = Review(
    pull_request_id=pr.id,
    severity="High",
    issue="Potential SQL Injection",
    recommendation="Use parameterized queries."
)

db.add(review)
db.commit()

print("Data Inserted Successfully!")