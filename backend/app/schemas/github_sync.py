from pydantic import BaseModel


class GitHubSyncResponse(BaseModel):
    prs_found: int
    prs_created: int
    prs_skipped: int