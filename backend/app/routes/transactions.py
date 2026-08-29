"""Transaction routes — list, detail, high-risk, with risk factor explanations."""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from ..database import query_transactions, get_transaction, get_high_risk_transactions
from ..risk_engine import explain_transaction

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.get("")
def list_transactions(
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    risk_level: Optional[str] = Query(None),
    decision: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    """List transactions with optional filters."""
    transactions = query_transactions(
        limit=limit, offset=offset,
        risk_level=risk_level, decision=decision, search=search
    )
    return {"transactions": transactions, "count": len(transactions)}


@router.get("/high-risk")
def high_risk_transactions(limit: int = Query(10, ge=1, le=50)):
    """Get top high-risk transactions needing attention."""
    transactions = get_high_risk_transactions(limit)
    # Enrich with explanations
    for txn in transactions:
        explanation = explain_transaction(txn)
        txn["risk_factors"] = explanation["risk_factors"]
        txn["ai_explanation"] = explanation["ai_explanation"]
    return {"transactions": transactions}


@router.get("/{transaction_id}")
def transaction_detail(transaction_id: str):
    """Get full transaction detail with AI explanation."""
    txn = get_transaction(transaction_id)
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")

    # Add risk explanation
    explanation = explain_transaction(txn)
    txn["risk_factors"] = explanation["risk_factors"]
    txn["ai_explanation"] = explanation["ai_explanation"]

    return txn
