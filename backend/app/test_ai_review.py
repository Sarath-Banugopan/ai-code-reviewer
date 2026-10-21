from app.services.ai_review_service import (
    review_patch
)

patch = """
- password = "123"
+ password = os.getenv("PASSWORD")
"""

result = review_patch(
    patch=patch
)
print(type(result))
print(result)