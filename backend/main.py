from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import create_tables, engine, Base
from routes import auth, policy, claim, weather

app = FastAPI(title="GigShield AI", description="Parametric Insurance for Delivery Workers")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Drop and recreate all tables
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(policy.router, prefix="/api/policy", tags=["Policy"])
app.include_router(claim.router, prefix="/api/claims", tags=["Claims"])
app.include_router(weather.router, prefix="/api", tags=["Weather"])  # New weather route

@app.get("/")
def root():
    return {"message": "GigShield AI - Parametric Insurance Platform"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)