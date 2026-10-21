from app.services.github_service import (
    get_pull_request_files
)

files = get_pull_request_files(
    "microsoft",
    "vscode",
    319625
)

print("Files Changed:", len(files))

if files:
    print(files[0]["filename"])

    if "patch" in files[0]:
        print(files[0]["patch"][:500])