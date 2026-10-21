from pydantic import BaseModel


class ReviewCreate(BaseModel):
    pull_request_id: int
    severity: str
    issue: str
    recommendation: str


class ReviewResponse(BaseModel):
    id: int
    pull_request_id: int
    severity: str
    issue: str
    recommendation: str

    model_config = {
        "from_attributes": True
    }