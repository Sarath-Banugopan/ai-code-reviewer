from app.services.github_service import (
    get_pull_request_files,
)

from app.services.ai_review_service import (
    review_patch,
)

files = get_pull_request_files(
    "microsoft",
    "vscode",
    319625,
)

if not files:
    print("No files found")
    raise SystemExit()

patch = files[0].get("patch")

if not patch:
    print("No patch found")
    raise SystemExit()

result = review_patch(
    patch=patch
)

print("PATCH:")
print(patch[:300])

print("\nREVIEW:")
print(result)