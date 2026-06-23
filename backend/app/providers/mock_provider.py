from app.providers.llm_provider import LLMProvider


class MockProvider(LLMProvider):

    def review_code(
        self,
        patch: str,
    ):
        return [
            {
                "severity": "Medium",
                "issue": "Potential code quality concern",
                "recommendation": "Review the modified code carefully."
            }
        ]