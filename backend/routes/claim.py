from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from models import Claim, Policy, get_db
from weather_service import get_real_weather

router = APIRouter()

class ClaimRequest(BaseModel):
    user_id: int

class ClaimCreate(BaseModel):
    user_id: int
    claim_type: str
    amount: float
    description: str
    weather_data: Optional[dict] = None

@router.post("/create")
def create_claim(claim: ClaimCreate, db: Session = Depends(get_db)):
    db_claim = Claim(
        user_id=claim.user_id,
        disruption_type=claim.claim_type,
        payout_amount=claim.amount,
        status="pending",
        weather_temp=claim.weather_data.get('temperature') if claim.weather_data else None,
        weather_rain=claim.weather_data.get('rainfall') if claim.weather_data else None
    )
    db.add(db_claim)
    db.commit()
    db.refresh(db_claim)
    
    return {
        "message": "Claim created successfully",
        "claim_id": db_claim.id,
        "status": db_claim.status
    }

@router.get("/claims/{user_id}")
def get_user_claims(user_id: int, db: Session = Depends(get_db)):
    claims = db.query(Claim).filter(Claim.user_id == user_id).order_by(Claim.created_at.desc()).all()
    return [
        {
            "id": claim.id,
            "disruption_type": claim.disruption_type,
            "payout_amount": claim.payout_amount,
            "status": claim.status,
            "created_at": claim.created_at,
            "weather_temp": claim.weather_temp,
            "weather_rain": claim.weather_rain
        }
        for claim in claims
    ]

@router.put("/{claim_id}/status")
def update_claim_status(claim_id: int, status_data: dict, db: Session = Depends(get_db)):
    claim = db.query(Claim).filter(Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")
    
    claim.status = status_data.get("status", claim.status)
    db.commit()
    
    return {"message": "Claim status updated", "status": claim.status}

@router.post("/auto-claim")
def process_auto_claim(claim_request: ClaimRequest, db: Session = Depends(get_db)):
    policy = db.query(Policy).filter(
        Policy.user_id == claim_request.user_id,
        Policy.is_active == True
    ).first()

    if not policy:
        return {"status": "rejected", "reason": "No active policy found", "payout": 0}

    from models import User
    user = db.query(User).filter(User.id == claim_request.user_id).first()
    city = user.city if user else "Mumbai"
    weather = get_real_weather(city)

    disruption_type = None
    payout = 0

    if weather["rainfall"] > 10:
        disruption_type = "Heavy Rain"
        payout = policy.coverage_amount * 0.25
    elif weather["temperature"] > 42:
        disruption_type = "Heatwave"
        payout = policy.coverage_amount * 0.20
    elif weather.get("aqi", 0) > 300:
        disruption_type = "Air Pollution"
        payout = policy.coverage_amount * 0.15
    elif weather["rainfall"] > 5:
        disruption_type = "Moderate Rain"
        payout = policy.coverage_amount * 0.15

    if disruption_type:
        claim = Claim(
            user_id=claim_request.user_id,
            policy_id=policy.id,
            disruption_type=disruption_type,
            payout_amount=round(payout, 2),
            status="approved",
            weather_temp=weather["temperature"],
            weather_rain=weather["rainfall"]
        )
        db.add(claim)
        db.commit()
        return {
            "status": "approved",
            "reason": disruption_type,
            "payout": round(payout, 2),
            "weather": weather
        }

    return {
        "status": "rejected",
        "reason": "Weather conditions do not meet claim thresholds",
        "payout": 0,
        "weather": weather
    }