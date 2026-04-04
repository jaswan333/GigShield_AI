from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from models import Policy, get_db
import random
from weather_service import get_real_weather

router = APIRouter()

class PolicyCreate(BaseModel):
    user_id: int
    plan_type: str

class PolicyResponse(BaseModel):
    id: int
    user_id: int
    plan_type: str
    base_premium: float
    final_premium: float
    coverage_amount: float

class RiskResponse(BaseModel):
    risk_level: str
    risk_multiplier: float
    rainfall: float
    temperature: float
    aqi: float

# AI risk calculation based on weather
def calculate_risk_assessment(city="Mumbai"):
    try:
        weather = get_real_weather(city)
        rainfall = weather.get('rainfall', 0)
        temperature = weather.get('temperature', 30)
        aqi = weather.get('aqi', 100)
    except:
        # Fallback to mock data
        rainfall = random.uniform(0, 50)
        temperature = random.uniform(25, 45)
        aqi = random.uniform(50, 300)
    
    # AI-based risk multiplier calculation
    risk_score = 0
    
    # Temperature risk (40°C+ is high risk)
    if temperature > 40:
        risk_score += 0.5
    elif temperature > 35:
        risk_score += 0.2
    
    # Rainfall risk (5mm+ is trigger condition)
    if rainfall > 10:
        risk_score += 0.6
    elif rainfall > 5:
        risk_score += 0.3
    
    # AQI risk
    if aqi > 300:
        risk_score += 0.4
    elif aqi > 200:
        risk_score += 0.2
    
    # Determine risk level and multiplier
    if risk_score >= 0.8:
        risk_level = "High"
        multiplier = 1.8
    elif risk_score >= 0.4:
        risk_level = "Medium"
        multiplier = 1.3
    else:
        risk_level = "Low"
        multiplier = 1.0
    
    return {
        "risk_level": risk_level,
        "risk_multiplier": multiplier,
        "rainfall": rainfall,
        "temperature": temperature,
        "aqi": aqi
    }

@router.get("/risk-premium", response_model=RiskResponse)
def get_risk_premium():
    return calculate_risk_assessment()

@router.post("/create-policy", response_model=PolicyResponse)
def create_policy(policy: PolicyCreate, db: Session = Depends(get_db)):
    # Deactivate existing policies for this user
    db.query(Policy).filter(Policy.user_id == policy.user_id).update({"is_active": False})
    
    # Get current risk assessment
    risk_data = calculate_risk_assessment()
    
    # Plan configurations with different prices
    plan_config = {
        "Basic": {"base": 15, "coverage": 500},
        "Standard": {"base": 30, "coverage": 1000},
        "Premium": {"base": 50, "coverage": 2000}
    }
    
    config = plan_config.get(policy.plan_type, plan_config["Standard"])
    final_premium = round(config["base"] * risk_data["risk_multiplier"], 2)
    
    db_policy = Policy(
        user_id=policy.user_id,
        plan_type=policy.plan_type,
        base_premium=config["base"],
        final_premium=final_premium,
        coverage_amount=config["coverage"]
    )
    
    db.add(db_policy)
    db.commit()
    db.refresh(db_policy)
    return db_policy

@router.get("/policy/{user_id}")
def get_user_policy(user_id: int, db: Session = Depends(get_db)):
    policy = db.query(Policy).filter(Policy.user_id == user_id, Policy.is_active == True).first()
    if not policy:
        return None
    return {
        "id": policy.id,
        "user_id": policy.user_id,
        "plan_type": policy.plan_type,
        "base_premium": policy.base_premium,
        "final_premium": policy.final_premium,
        "coverage_amount": policy.coverage_amount,
        "is_active": policy.is_active,
        "created_at": policy.created_at
    }