from pydantic import BaseModel


class ReviewSummaryResponse(BaseModel):
    total: int
    critical: int
    high: int
    medium: int
    low: int

    risk_score: str