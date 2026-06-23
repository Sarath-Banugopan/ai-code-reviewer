from pydantic import BaseModel


class ReviewGenerationRequest(BaseModel):
    owner: str
    repo: str
    pr_number: int
    pull_request_id: int