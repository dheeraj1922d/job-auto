"""
Users API endpoints (placeholder)
"""
from fastapi import APIRouter

router = APIRouter()

@router.get("/")
async def placeholder():
    return {"message": "Users endpoints - Implementation pending"}
