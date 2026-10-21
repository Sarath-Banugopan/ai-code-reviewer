from app.services.github_service import get_repository

data = get_repository(
    "microsoft",
    "vscode"
)

print(data["full_name"])
print(data["stargazers_count"])