from app.database.base import Base
from app.database.database import engine

from app.models.repository import Repository
from app.models.pull_request import PullRequest
from app.models.review import Review

Base.metadata.create_all(bind=engine)

print("Tables Created Successfully!")