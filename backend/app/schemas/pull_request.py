from pydantic import BaseModel


class PullRequestCreate(BaseModel):
    repository_id: int
    pr_number: int
    author: str
    status: str


class PullRequestResponse(BaseModel):
    id: int
    repository_id: int
    pr_number: int
    author: str
    status: str
    review_status: str

    model_config = {
        "from_attributes": True
    }