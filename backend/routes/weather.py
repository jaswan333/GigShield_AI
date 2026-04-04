from fastapi import APIRouter
from weather_service import get_real_weather

router = APIRouter()

@router.get("/weather/{city}")
def get_weather_risk(city: str):
    """
    Get real-time weather data and risk assessment for a city
    
    Args:
        city (str): City name for weather lookup
        
    Returns:
        dict: Weather data with trigger status
    """
    weather_data = get_real_weather(city)
    return weather_data