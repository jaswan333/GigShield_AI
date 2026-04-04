import requests
import random

OPENWEATHER_API_KEY = "demo_key"
OPENWEATHER_BASE_URL = "http://api.openweathermap.org/data/2.5/weather"

CITY_WEATHER_PROFILES = {
    "mumbai": {"temp_range": (26, 38), "rain_range": (0, 20), "humidity_range": (70, 95)},
    "delhi": {"temp_range": (22, 45), "rain_range": (0, 10), "humidity_range": (30, 80)},
    "chennai": {"temp_range": (28, 40), "rain_range": (0, 15), "humidity_range": (65, 90)},
    "bangalore": {"temp_range": (20, 35), "rain_range": (0, 12), "humidity_range": (50, 85)},
    "hyderabad": {"temp_range": (24, 42), "rain_range": (0, 10), "humidity_range": (40, 80)},
    "kolkata": {"temp_range": (25, 40), "rain_range": (0, 18), "humidity_range": (60, 90)},
    "pune": {"temp_range": (22, 38), "rain_range": (0, 14), "humidity_range": (45, 85)},
    "ahmedabad": {"temp_range": (25, 45), "rain_range": (0, 8), "humidity_range": (30, 75)},
}

def get_weather_description(temp, rainfall, humidity):
    if rainfall > 10:
        return "Heavy Rain"
    elif rainfall > 5:
        return "Moderate Rain"
    elif rainfall > 2:
        return "Light Rain"
    elif temp > 42:
        return "Extreme Heat"
    elif temp > 38:
        return "Hot & Sunny"
    elif temp > 30:
        return "Partly Cloudy"
    elif humidity > 85:
        return "Humid & Cloudy"
    else:
        return "Clear Sky"

def get_real_weather(city: str):
    try:
        city_key = city.lower().strip()
        profile = CITY_WEATHER_PROFILES.get(city_key, {
            "temp_range": (25, 42),
            "rain_range": (0, 12),
            "humidity_range": (40, 85)
        })

        temperature = round(random.uniform(*profile["temp_range"]), 1)
        rainfall = round(random.uniform(*profile["rain_range"]), 1)
        humidity = round(random.uniform(*profile["humidity_range"]), 1)
        wind_speed = round(random.uniform(5, 45), 1)
        aqi = round(random.uniform(50, 350), 0)
        visibility = round(random.uniform(2, 15), 1)
        feels_like = round(temperature + random.uniform(-3, 3), 1)

        description = get_weather_description(temperature, rainfall, humidity)

        trigger_rain = rainfall > 5
        trigger_heat = temperature > 40
        trigger_aqi = aqi > 300
        trigger = trigger_rain or trigger_heat or trigger_aqi

        trigger_reasons = []
        if trigger_rain:
            trigger_reasons.append(f"Heavy rainfall ({rainfall}mm > 5mm threshold)")
        if trigger_heat:
            trigger_reasons.append(f"Extreme heat ({temperature}°C > 40°C threshold)")
        if trigger_aqi:
            trigger_reasons.append(f"Poor air quality (AQI {aqi} > 300 threshold)")

        risk_level = "Low"
        if trigger_heat or (rainfall > 10) or (aqi > 300):
            risk_level = "High"
        elif (rainfall > 5) or (temperature > 35) or (aqi > 200):
            risk_level = "Medium"

        return {
            "city": city,
            "temperature": temperature,
            "feels_like": feels_like,
            "rainfall": rainfall,
            "humidity": humidity,
            "wind_speed": wind_speed,
            "aqi": int(aqi),
            "visibility": visibility,
            "description": description,
            "risk_level": risk_level,
            "trigger": trigger,
            "trigger_reasons": trigger_reasons,
            "status": "success"
        }

    except Exception as e:
        return {
            "city": city,
            "temperature": 30.0,
            "feels_like": 32.0,
            "rainfall": 0.0,
            "humidity": 60.0,
            "wind_speed": 10.0,
            "aqi": 100,
            "visibility": 10.0,
            "description": "Clear Sky",
            "risk_level": "Low",
            "trigger": False,
            "trigger_reasons": [],
            "status": "error",
            "error": str(e)
        }
