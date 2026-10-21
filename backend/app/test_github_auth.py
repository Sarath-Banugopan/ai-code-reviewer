from app.services.github_service import (
    get_repository,
)

repo = get_repository(
    "microsoft",
    "vscode",
)

print(repo["full_name"])
print(repo["private"])