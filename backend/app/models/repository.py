from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


class Repository(Base):
    __tablename__ = "repositories"

    id: Mapped[int] = mapped_column(primary_key=True)

    name: Mapped[str] = mapped_column(String(255))

    owner: Mapped[str] = mapped_column(String(255))

    pull_requests: Mapped[list["PullRequest"]] = relationship(
    back_populates="repository"
    )