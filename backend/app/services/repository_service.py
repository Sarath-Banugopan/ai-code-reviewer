from sqlalchemy.orm import Session

from app.models.repository import Repository


def create_repository(
    db: Session,
    name: str,
    owner: str,
):
    repo = Repository(
        name=name,
        owner=owner,
    )

    db.add(repo)
    db.commit()
    db.refresh(repo)

    return repo


def get_repositories(
    db: Session,
):
    return db.query(Repository).all()