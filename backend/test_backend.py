import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from models import create_tables
from routes.policy import calculate_risk_premium

def test_backend():
    print("Testing GigShield AI Backend...")
    
    # Test database creation
    try:
        create_tables()
        print("[OK] Database tables created successfully")
    except Exception as e:
        print(f"[ERROR] Database error: {e}")
        return False
    
    # Test AI risk calculation
    try:
        risk_data = calculate_risk_premium()
        print(f"[OK] AI Risk Calculation: {risk_data['risk_level']} - Rs.{risk_data['premium']}")
    except Exception as e:
        print(f"[ERROR] AI calculation error: {e}")
        return False
    
    print("[OK] Backend test completed successfully!")
    return True

if __name__ == "__main__":
    test_backend()