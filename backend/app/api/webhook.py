from fastapi import APIRouter, Request

router = APIRouter(
    prefix="/webhooks",
    tags=["Webhooks"],
)


@router.post("/github")
async def github_webhook(
    request: Request,
):
    payload = await request.json()

    return {
        "received": True,
    }