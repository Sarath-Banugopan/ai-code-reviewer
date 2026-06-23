from abc import ABC, abstractmethod


class LLMProvider(ABC):

    @abstractmethod
    def review_code(
        self,
        patch: str,
    ):
        pass