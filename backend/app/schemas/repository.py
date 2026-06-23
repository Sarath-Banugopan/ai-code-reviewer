from pydantic import BaseModel


class RepositoryCreate(BaseModel):
    name: str
    owner: str


class RepositoryResponse(BaseModel):
    id: int
    name: str
    owner: str

    model_config = {
        "from_attributes": True
    }