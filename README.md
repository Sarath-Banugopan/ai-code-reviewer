# PR Sentinel

PR Sentinel is a FastAPI and React application that reviews GitHub pull request diffs with Gemini and displays findings in a glass-style dashboard.

## Requirements

- Windows with PowerShell
- Python 3.12
- Node.js and npm
- PostgreSQL
- A Gemini API key
- A GitHub personal access token for private repositories or GitHub API access

## Initial setup

### 1. Configure PostgreSQL

Create a PostgreSQL database named `aicode_review`, then open:

```text
backend/app/database/database.py
```

Set `DATABASE_URL` to a SQLAlchemy PostgreSQL connection string for that database. The existing format should look like:

```text
postgresql://USERNAME:PASSWORD@localhost:5432/aicode_review
```

Replace `USERNAME` and `PASSWORD` with your PostgreSQL credentials. Do not commit the completed connection string.

Create the tables with Alembic or Python:

```powershell
Set-Location backend
.\venv\Scripts\python.exe app\database\init_db.py
```

### 2. Configure API keys

Create `backend/.env` if it does not already exist:

```dotenv
GEMINI_API_KEY=your-gemini-api-key
GITHUB_TOKEN=your-github-personal-access-token
```

- `GEMINI_API_KEY` is used for pull request review generation.
- `GITHUB_TOKEN` is optional for public repositories, but recommended and required for private repositories.
- Keep both values out of source control.

### 3. Verify dependencies

The repository may already contain virtual environments and installed dependencies. To restore or prepare dependencies:

```powershell
Set-Location backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt

Set-Location ..\frontend
npm install
Set-Location ..
```

If PowerShell blocks `Activate.ps1`, use this command instead:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

## Run the application

Open two PowerShell terminals from the repository root.

### Terminal 1: Backend

```powershell
Set-Location backend
.\venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend URLs:

- Application: http://127.0.0.1:8000/
- Health check: http://127.0.0.1:8000/health
- API documentation: http://127.0.0.1:8000/docs

### Terminal 2: Frontend

```powershell
Set-Location frontend
npm.cmd run dev -- --host 127.0.0.1
```

Open the application at:

```text
http://127.0.0.1:5173/
```

The frontend proxies `/api` requests to the backend on port `8000`.

To verify both services:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
Invoke-RestMethod http://127.0.0.1:5173/api/health
```

Expected result:

```json
{"status":"healthy"}
```

## Demo: review a real GitHub pull request

Use a repository you own or can submit a pull request to.

### 1. Create a demo branch

From a local clone:

```powershell
git checkout -b demo/pr-review
```

Add a small, intentional code change that Gemini can identify, such as unsafe input handling, a missing null check, an SQL injection risk, or a resource leak.

Example in a Python function:

```python
def get_user(cursor, username):
    cursor.execute(f"SELECT * FROM users WHERE username = '{username}'")
```

The demo is more convincing if the issue is real and the PR patch contains enough context for Gemini to analyze.

Commit and push:

```powershell
git add .
git commit -m "Add demo review finding"
git push -u origin demo/pr-review
```

### 2. Open the pull request

On GitHub:

1. Open the repository.
2. Choose **Compare & pull request**.
3. Add a title such as `Demo: review SQL query handling`.
4. Create the pull request.
5. Copy its pull request number.

### 3. Connect the repository

In PR Sentinel:

1. Open `Repositories`.
2. Choose `Add Repository`.
3. Enter the repository name and owner.
4. Choose `Sync GitHub PRs`.

The owner is the GitHub account or organization, and the name is the repository name only. For example:

```text
Owner: octocat
Repository name: demo-repo
```

### 4. Start the review

1. Open `Pull Requests`.
2. Find the pull request by author or PR number.
3. Choose `Review`.
4. Wait for the review status to change to `reviewed`.
5. Open `View Report` to see severity, issue, and recommendation.

You can also open the Dashboard to see:

- AI-reviewed pull request count
- High and critical findings
- Repository health score
- Recent findings

### 5. How to explain the demo

- A GitHub pull request is registered and synced.
- PR Sentinel retrieves the PR file patches through the GitHub API.
- Gemini 2.5 Flash examines each patch and returns structured findings.
- Each finding is stored in PostgreSQL.
- The dashboard aggregates findings into health and severity metrics.
- The review details page presents the issue and suggested fix.

## Quick demo without GitHub

Use this only when GitHub API access is unavailable:

1. Add a repository in the UI.
2. Open `Pull Requests`.
3. Choose `Register PR`.
4. Enter a repository, PR number, author, and status.
5. The database row is created, but the real GitHub review requires a matching public or authenticated GitHub PR.

For a meaningful AI finding, use the GitHub sync flow rather than manual registration.

## Troubleshooting

### Backend does not start

- Confirm PostgreSQL is running.
- Confirm `backend/.env` contains `GEMINI_API_KEY`.
- Confirm `DATABASE_URL` in `backend/app/database/database.py` is valid.
- Run the health endpoint: http://127.0.0.1:8000/health

### Frontend cannot reach the backend

- Confirm Vite is running on port `5173`.
- Confirm FastAPI is running on port `8000`.
- Test: http://127.0.0.1:5173/api/health

### GitHub sync returns no pull requests

- Confirm the repository owner and name are correct.
- Confirm the PR is open or exists in the repository.
- Confirm `GITHUB_TOKEN` is valid and has access to the repository.

### Review stays `failed`

- Confirm the Gemini API key is valid.
- Confirm the PR patch contains changed code with a file patch.
- Confirm the GitHub token can read the repository and PR files.

### Review stays `pending`

- Verify the PR number belongs to the synced repository.
- Ensure GitHub returns a `patch` field for the changed file.
- Try reviewing a PR that changes a source file rather than only renaming, deleting, or adding binary files.
