from app.core.config import settings

from google import genai

from app.providers.llm_provider import LLMProvider


class GeminiProvider(LLMProvider):

    def __init__(self):
        self.client = genai.Client(
    api_key=settings.GEMINI_API_KEY
    )

    def review_code(
        self,
        patch: str,
    ):
        prompt = f"""
You are an expert software engineer performing pull request reviews.

Review ONLY the final code after the change.

Rules:
1. Ignore issues that existed in deleted code.
2. Report only issues that exist in the final code.
3. If no issues exist, return an empty JSON array [].
4. Severity must be one of:
   - critical
   - high
   - medium
   - low

5. Report only:
   - security vulnerabilities
   - logical bugs
   - reliability issues
   - performance issues
   - maintainability concerns

6. Do NOT report:
   - formatting issues
   - code style preferences
   - blank lines
   - missing newline at end of file
   - naming preferences
   - comments unless they cause a real problem

7. Focus on high-signal findings that a senior engineer would leave during a pull request review.

Return ONLY valid JSON.

Format:

[
  {{
    "severity": "low",
    "issue": "Description",
    "recommendation": "Suggested fix"
  }}
]

Git Diff:

{patch}
"""

        response = self.client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
        )

        return response.text