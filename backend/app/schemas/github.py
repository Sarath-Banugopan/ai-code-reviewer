from pydantic import BaseModel


class GitHubUserResponse(BaseModel):
    login: str
    name: str | None
    public_repos: int
    followers: int
    following: int

class GitHubPullRequestResponse(BaseModel):
    number: int
    title: str
    state: str