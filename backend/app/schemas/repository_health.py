from pydantic import BaseModel


class RepositoryHealthResponse(BaseModel):
    repository_id: int
    health_score: int