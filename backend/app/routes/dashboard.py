"""Dashboard route — aggregate stats for the overview."""

from fastapi import APIRouter
from ..database import get_dashboard_stats

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def dashboard_stats():
    """Get aggregate dashboard statistics and AI insight."""
    return get_dashboard_stats()
