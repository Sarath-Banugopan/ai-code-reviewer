from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Review(Base):
    __tablename__ = "reviews"

    id: Mapped[int] = mapped_column(primary_key=True)

    pull_request_id: Mapped[int] = mapped_column(
        ForeignKey("pull_requests.id")
    )

    severity: Mapped[str] = mapped_column(
        String(50)
    )

    issue: Mapped[str] = mapped_column(
        Text
    )

    recommendation: Mapped[str] = mapped_column(
        Text
    )

    pull_request: Mapped["PullRequest"] = relationship(
    back_populates="reviews"
    )