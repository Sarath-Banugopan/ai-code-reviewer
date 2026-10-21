from app.services.github_service import (
    get_pull_requests
)

prs = get_pull_requests(
    "microsoft",
    "vscode"
)

print("PR Count:", len(prs))

if prs:
    print("First PR:")
    print(prs[0]["number"])
    print(prs[0]["title"])