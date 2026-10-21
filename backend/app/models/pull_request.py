from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship
)

from app.database.base import Base


class PullRequest(Base):
    __tablename__ = "pull_requests"
    
    id: Mapped[int] = mapped_column(primary_key=True)

    repository_id: Mapped[int] = mapped_column(
        ForeignKey("repositories.id")
    )

    pr_number: Mapped[int]

    author: Mapped[str] = mapped_column(String(255))

    status: Mapped[str] = mapped_column(String(50))

    review_status: Mapped[str] = mapped_column(
        String(50),
        default="pending"
    )

    repository: Mapped["Repository"] = relationship(
    back_populates="pull_requests"
    )

    reviews: Mapped[list["Review"]] = relationship(
        back_populates="pull_request"
    )