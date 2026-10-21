from app.services.github_service import (
    get_my_repositories,
)

repos = get_my_repositories()

print("Repo Count:", len(repos))

for repo in repos[:10]:
    print(repo["name"])