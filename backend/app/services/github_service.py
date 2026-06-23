import requests

from app.core.config import settings

HEADERS = {}

if settings.GITHUB_TOKEN:
    HEADERS["Authorization"] = (
        f"Bearer {settings.GITHUB_TOKEN}"
    )

def get_repository(owner: str, repo: str):
    url = f"https://api.github.com/repos/{owner}/{repo}"

    response = requests.get(
    url,
    headers=HEADERS,
)

    return response.json()

def get_pull_requests(
    owner: str,
    repo: str,
):
    url = (
        f"https://api.github.com/repos/"
        f"{owner}/{repo}/pulls"
    )

    response = requests.get(
        url,
        headers=HEADERS,
    )

    response.raise_for_status()

    return response.json()

def get_pull_request_files(
    owner: str,
    repo: str,
    pr_number: int,
):
    url = (
        f"https://api.github.com/repos/"
        f"{owner}/{repo}/pulls/"
        f"{pr_number}/files"
    )

    response = requests.get(
        url,
        headers=HEADERS,
    )

    response.raise_for_status()

    return response.json()

def get_my_repositories():
    url = "https://api.github.com/user/repos"

    response = requests.get(
        url,
        headers=HEADERS,
    )

    response.raise_for_status()

    return response.json()

def get_my_repository_pull_requests(
    repo: str,
):
    url = (
        f"https://api.github.com/repos/"
        f"{settings.GITHUB_USERNAME}/{repo}/pulls"
    )

    response = requests.get(
        url,
        headers=HEADERS,
    )

    response.raise_for_status()

    return response.json()  

def get_current_user():
    url = "https://api.github.com/user"

    response = requests.get(
        url,
        headers=HEADERS,
    )

    response.raise_for_status()

    return response.json()

def get_repository_pull_requests(
    owner: str,
    repo: str,
):
    url = (
        f"https://api.github.com/repos/"
        f"{owner}/{repo}/pulls"
    )

    response = requests.get(
        url,
        headers=HEADERS,
    )

    response.raise_for_status()

    return response.json()