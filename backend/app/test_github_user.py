import requests

from app.core.config import settings

headers = {
    "Authorization": f"Bearer {settings.GITHUB_TOKEN}"
}

response = requests.get(
    "https://api.github.com/user",
    headers=headers,
)

response.raise_for_status()

data = response.json()

print(data["login"])