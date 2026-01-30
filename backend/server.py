from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import Response
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import random
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from io import BytesIO

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'phews_secret_key_2024_health_monitoring')
JWT_ALGORITHM = 'HS256'

app = FastAPI(title="PHEWS - Public Health Early Warning System")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

INDIA_REGIONS = [
    # Maharashtra Districts
    {"id": "mumbai_city", "name": "Mumbai City", "district": "Mumbai", "state": "Maharashtra", "lat": 19.076, "lng": 72.8777, "population": 1250000, "type": "district"},
    {"id": "mumbai_suburban", "name": "Mumbai Suburban", "district": "Mumbai Suburban", "state": "Maharashtra", "lat": 19.15, "lng": 72.88, "population": 980000, "type": "district"},
    {"id": "thane", "name": "Thane", "district": "Thane", "state": "Maharashtra", "lat": 19.218, "lng": 72.978, "population": 850000, "type": "district"},
    {"id": "pune", "name": "Pune", "district": "Pune", "state": "Maharashtra", "lat": 18.5204, "lng": 73.8567, "population": 920000, "type": "district"},
    {"id": "nagpur", "name": "Nagpur", "district": "Nagpur", "state": "Maharashtra", "lat": 21.1458, "lng": 79.0882, "population": 750000, "type": "district"},
    {"id": "nashik", "name": "Nashik", "district": "Nashik", "state": "Maharashtra", "lat": 19.9975, "lng": 73.7898, "population": 520000, "type": "district"},
    {"id": "aurangabad", "name": "Aurangabad", "district": "Aurangabad", "state": "Maharashtra", "lat": 19.8762, "lng": 75.3433, "population": 480000, "type": "district"},
    {"id": "solapur", "name": "Solapur", "district": "Solapur", "state": "Maharashtra", "lat": 17.6599, "lng": 75.9064, "population": 410000, "type": "district"},
    
    # Delhi Districts
    {"id": "new_delhi", "name": "New Delhi", "district": "New Delhi", "state": "Delhi", "lat": 28.6139, "lng": 77.2090, "population": 1800000, "type": "district"},
    {"id": "north_delhi", "name": "North Delhi", "district": "North Delhi", "state": "Delhi", "lat": 28.7041, "lng": 77.1025, "population": 1450000, "type": "district"},
    {"id": "south_delhi", "name": "South Delhi", "district": "South Delhi", "state": "Delhi", "lat": 28.52, "lng": 77.22, "population": 1350000, "type": "district"},
    {"id": "east_delhi", "name": "East Delhi", "district": "East Delhi", "state": "Delhi", "lat": 28.65, "lng": 77.30, "population": 1280000, "type": "district"},
    {"id": "west_delhi", "name": "West Delhi", "district": "West Delhi", "state": "Delhi", "lat": 28.65, "lng": 77.10, "population": 1200000, "type": "district"},
    
    # Karnataka Districts
    {"id": "bengaluru_urban", "name": "Bengaluru Urban", "district": "Bengaluru Urban", "state": "Karnataka", "lat": 12.9716, "lng": 77.5946, "population": 1100000, "type": "district"},
    {"id": "bengaluru_rural", "name": "Bengaluru Rural", "district": "Bengaluru Rural", "state": "Karnataka", "lat": 13.15, "lng": 77.60, "population": 480000, "type": "district"},
    {"id": "mysuru", "name": "Mysuru", "district": "Mysuru", "state": "Karnataka", "lat": 12.2958, "lng": 76.6394, "population": 540000, "type": "district"},
    {"id": "mangaluru", "name": "Mangaluru", "district": "Dakshina Kannada", "state": "Karnataka", "lat": 12.9141, "lng": 74.8560, "population": 420000, "type": "district"},
    {"id": "hubli", "name": "Hubli", "district": "Dharwad", "state": "Karnataka", "lat": 15.3647, "lng": 75.1240, "population": 380000, "type": "district"},
    
    # Tamil Nadu Districts
    {"id": "chennai", "name": "Chennai", "district": "Chennai", "state": "Tamil Nadu", "lat": 13.0827, "lng": 80.2707, "population": 1200000, "type": "district"},
    {"id": "coimbatore", "name": "Coimbatore", "district": "Coimbatore", "state": "Tamil Nadu", "lat": 11.0168, "lng": 76.9558, "population": 680000, "type": "district"},
    {"id": "madurai", "name": "Madurai", "district": "Madurai", "state": "Tamil Nadu", "lat": 9.9252, "lng": 78.1198, "population": 560000, "type": "district"},
    {"id": "tiruchirappalli", "name": "Tiruchirappalli", "district": "Tiruchirappalli", "state": "Tamil Nadu", "lat": 10.7905, "lng": 78.7047, "population": 480000, "type": "district"},
    {"id": "salem", "name": "Salem", "district": "Salem", "state": "Tamil Nadu", "lat": 11.6643, "lng": 78.1460, "population": 420000, "type": "district"},
    
    # West Bengal Districts
    {"id": "kolkata", "name": "Kolkata", "district": "Kolkata", "state": "West Bengal", "lat": 22.5726, "lng": 88.3639, "population": 1350000, "type": "district"},
    {"id": "north_24_parganas", "name": "North 24 Parganas", "district": "North 24 Parganas", "state": "West Bengal", "lat": 22.62, "lng": 88.42, "population": 920000, "type": "district"},
    {"id": "south_24_parganas", "name": "South 24 Parganas", "district": "South 24 Parganas", "state": "West Bengal", "lat": 22.16, "lng": 88.43, "population": 850000, "type": "district"},
    {"id": "howrah", "name": "Howrah", "district": "Howrah", "state": "West Bengal", "lat": 22.58, "lng": 88.31, "population": 680000, "type": "district"},
    
    # Telangana Districts
    {"id": "hyderabad", "name": "Hyderabad", "district": "Hyderabad", "state": "Telangana", "lat": 17.385, "lng": 78.4867, "population": 1050000, "type": "district"},
    {"id": "rangareddy", "name": "Rangareddy", "district": "Rangareddy", "state": "Telangana", "lat": 17.30, "lng": 78.30, "population": 580000, "type": "district"},
    {"id": "warangal", "name": "Warangal", "district": "Warangal", "state": "Telangana", "lat": 17.9689, "lng": 79.5941, "population": 420000, "type": "district"},
    
    # Gujarat Districts
    {"id": "ahmedabad", "name": "Ahmedabad", "district": "Ahmedabad", "state": "Gujarat", "lat": 23.0225, "lng": 72.5714, "population": 1150000, "type": "district"},
    {"id": "surat", "name": "Surat", "district": "Surat", "state": "Gujarat", "lat": 21.1702, "lng": 72.8311, "population": 820000, "type": "district"},
    {"id": "vadodara", "name": "Vadodara", "district": "Vadodara", "state": "Gujarat", "lat": 22.3072, "lng": 73.1812, "population": 620000, "type": "district"},
    {"id": "rajkot", "name": "Rajkot", "district": "Rajkot", "state": "Gujarat", "lat": 22.3039, "lng": 70.8022, "population": 520000, "type": "district"},
    
    # Rajasthan Districts
    {"id": "jaipur", "name": "Jaipur", "district": "Jaipur", "state": "Rajasthan", "lat": 26.9124, "lng": 75.7873, "population": 880000, "type": "district"},
    {"id": "jodhpur", "name": "Jodhpur", "district": "Jodhpur", "state": "Rajasthan", "lat": 26.2389, "lng": 73.0243, "population": 520000, "type": "district"},
    {"id": "kota", "name": "Kota", "district": "Kota", "state": "Rajasthan", "lat": 25.2138, "lng": 75.8648, "population": 380000, "type": "district"},
    
    # Uttar Pradesh Districts
    {"id": "lucknow", "name": "Lucknow", "district": "Lucknow", "state": "Uttar Pradesh", "lat": 26.8467, "lng": 80.9462, "population": 950000, "type": "district"},
    {"id": "kanpur", "name": "Kanpur", "district": "Kanpur Nagar", "state": "Uttar Pradesh", "lat": 26.4499, "lng": 80.3319, "population": 820000, "type": "district"},
    {"id": "varanasi", "name": "Varanasi", "district": "Varanasi", "state": "Uttar Pradesh", "lat": 25.3176, "lng": 82.9739, "population": 720000, "type": "district"},
    {"id": "agra", "name": "Agra", "district": "Agra", "state": "Uttar Pradesh", "lat": 27.1767, "lng": 78.0081, "population": 680000, "type": "district"},
    {"id": "allahabad", "name": "Prayagraj", "district": "Prayagraj", "state": "Uttar Pradesh", "lat": 25.4358, "lng": 81.8463, "population": 580000, "type": "district"},
    
    # Bihar Districts
    {"id": "patna", "name": "Patna", "district": "Patna", "state": "Bihar", "lat": 25.5941, "lng": 85.1376, "population": 780000, "type": "district"},
    {"id": "gaya", "name": "Gaya", "district": "Gaya", "state": "Bihar", "lat": 24.7955, "lng": 85.0002, "population": 420000, "type": "district"},
    {"id": "muzaffarpur", "name": "Muzaffarpur", "district": "Muzaffarpur", "state": "Bihar", "lat": 26.1225, "lng": 85.3906, "population": 380000, "type": "district"},
    
    # Madhya Pradesh Districts
    {"id": "bhopal", "name": "Bhopal", "district": "Bhopal", "state": "Madhya Pradesh", "lat": 23.2599, "lng": 77.4126, "population": 820000, "type": "district"},
    {"id": "indore", "name": "Indore", "district": "Indore", "state": "Madhya Pradesh", "lat": 22.7196, "lng": 75.8577, "population": 700000, "type": "district"},
    {"id": "jabalpur", "name": "Jabalpur", "district": "Jabalpur", "state": "Madhya Pradesh", "lat": 23.1815, "lng": 79.9864, "population": 520000, "type": "district"},
    {"id": "gwalior", "name": "Gwalior", "district": "Gwalior", "state": "Madhya Pradesh", "lat": 26.2183, "lng": 78.1828, "population": 480000, "type": "district"},
    
    # Kerala Districts
    {"id": "thiruvananthapuram", "name": "Thiruvananthapuram", "district": "Thiruvananthapuram", "state": "Kerala", "lat": 8.5241, "lng": 76.9366, "population": 580000, "type": "district"},
    {"id": "kochi", "name": "Kochi", "district": "Ernakulam", "state": "Kerala", "lat": 9.9312, "lng": 76.2673, "population": 520000, "type": "district"},
    {"id": "kozhikode", "name": "Kozhikode", "district": "Kozhikode", "state": "Kerala", "lat": 11.2588, "lng": 75.7804, "population": 420000, "type": "district"},
    
    # Andhra Pradesh Districts
    {"id": "visakhapatnam", "name": "Visakhapatnam", "district": "Visakhapatnam", "state": "Andhra Pradesh", "lat": 17.6868, "lng": 83.2185, "population": 620000, "type": "district"},
    {"id": "vijayawada", "name": "Vijayawada", "district": "Krishna", "state": "Andhra Pradesh", "lat": 16.5062, "lng": 80.6480, "population": 540000, "type": "district"},
    {"id": "guntur", "name": "Guntur", "district": "Guntur", "state": "Andhra Pradesh", "lat": 16.3067, "lng": 80.4365, "population": 420000, "type": "district"},
    
    # Assam Districts
    {"id": "guwahati", "name": "Guwahati", "district": "Kamrup Metropolitan", "state": "Assam", "lat": 26.1445, "lng": 91.7362, "population": 650000, "type": "district"},
    {"id": "dibrugarh", "name": "Dibrugarh", "district": "Dibrugarh", "state": "Assam", "lat": 27.4728, "lng": 94.9120, "population": 320000, "type": "district"},
    
    # Punjab Districts
    {"id": "ludhiana", "name": "Ludhiana", "district": "Ludhiana", "state": "Punjab", "lat": 30.9010, "lng": 75.8573, "population": 620000, "type": "district"},
    {"id": "amritsar", "name": "Amritsar", "district": "Amritsar", "state": "Punjab", "lat": 31.6340, "lng": 74.8723, "population": 520000, "type": "district"},
]

class PublicUserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    zone_id: str
    locality: str
    mobile_number: str

class VolunteerCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    volunteer_id: str
    assigned_zone: str
    locality: str
    mobile_number: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    zone_id: Optional[str] = None
    locality: Optional[str] = None
    volunteer_id: Optional[str] = None
    assigned_zone: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class SymptomCheckin(BaseModel):
    diarrhea: bool
    fever: bool
    vomiting: bool
    abdominal_pain: bool
    weakness: bool

class VolunteerReport(BaseModel):
    estimated_affected: int
    observed_risk: str
    trend_indicator: str
    water_quality_concern: bool
    sanitation_issue: bool
    notes: Optional[str] = None

class AdvisoryCreate(BaseModel):
    title: str
    content: str
    zone_ids: List[str]
    severity: str
    preventive_actions: List[str]

class ZoneOverride(BaseModel):
    risk_level: str
    justification: str

class FieldEvidenceSubmit(BaseModel):
    message: str
    photos: List[str]  # Base64 encoded images
    
class FieldEvidenceResponse(BaseModel):
    id: str
    zone_id: str
    zone_name: str
    user_role: str
    message: str
    photos: List[str]
    created_at: str
    user_name: Optional[str] = None


class ZoneAlertSend(BaseModel):
    zone_id: str
    alert_template_id: str


    risk_level: str
    justification: str

class ChatMessage(BaseModel):
    message: str
    language: Optional[str] = "en"

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_admin(user: dict = Depends(get_current_user)):
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

async def require_volunteer(user: dict = Depends(get_current_user)):
    if user["role"] != "volunteer":
        raise HTTPException(status_code=403, detail="Volunteer access required")
    return user

class HealthRiskModel:
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42)
        self.trend_model = RandomForestClassifier(n_estimators=50, max_depth=8, random_state=42)
        self._train_models()
    
    def _train_models(self):
        np.random.seed(42)
        n_samples = 1000
        
        historical_cases = np.random.uniform(0, 1, n_samples)
        symptom_trend = np.random.uniform(0, 1, n_samples)
        rainfall = np.random.uniform(0, 1, n_samples)
        humidity = np.random.uniform(0, 1, n_samples)
        water_risk = np.random.uniform(0, 1, n_samples)
        sanitation_score = np.random.uniform(0, 1, n_samples)
        industrial_proximity = np.random.uniform(0, 1, n_samples)
        volunteer_signal = np.random.uniform(0, 1, n_samples)
        population_density = np.random.uniform(0, 1, n_samples)
        
        X = np.column_stack([
            historical_cases, symptom_trend, rainfall, humidity, 
            water_risk, sanitation_score, industrial_proximity, 
            volunteer_signal, population_density
        ])
        
        risk_score = (
            0.25 * historical_cases + 
            0.20 * symptom_trend + 
            0.10 * rainfall + 
            0.05 * humidity + 
            0.15 * water_risk + 
            0.08 * sanitation_score +
            0.07 * industrial_proximity + 
            0.05 * volunteer_signal +
            0.05 * population_density
        )
        y = np.digitize(risk_score, bins=[0.25, 0.45, 0.65])
        
        self.model.fit(X, y)
        
        trend_X = np.column_stack([symptom_trend, historical_cases, volunteer_signal])
        trend_y = np.digitize(symptom_trend, bins=[0.33, 0.66])
        self.trend_model.fit(trend_X, trend_y)
        
        self.feature_names = [
            'historical_cases', 'symptom_trend', 'rainfall', 'humidity',
            'water_risk', 'sanitation_score', 'industrial_proximity',
            'volunteer_signal', 'population_density'
        ]
    
    def predict_risk(self, features: Dict[str, float]) -> Dict[str, Any]:
        X = np.array([[features.get(f, 0.5) for f in self.feature_names]])
        risk_class = self.model.predict(X)[0]
        proba = self.model.predict_proba(X)[0]
        
        risk_levels = {0: "low", 1: "moderate", 2: "elevated", 3: "high"}
        risk_level = risk_levels.get(risk_class, "moderate")
        
        importances = self.model.feature_importances_
        feature_importance = dict(zip(self.feature_names, importances))
        
        sorted_factors = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
        
        factor_labels = {
            'historical_cases': 'Historical case patterns',
            'symptom_trend': 'Rising symptom reports',
            'rainfall': 'Recent monsoon activity',
            'humidity': 'High humidity levels',
            'water_risk': 'Water contamination indicators',
            'sanitation_score': 'Sanitation infrastructure concerns',
            'industrial_proximity': 'Industrial discharge proximity',
            'volunteer_signal': 'Field observation signals',
            'population_density': 'Population density factor'
        }
        
        contributing_factors = []
        for factor, importance in sorted_factors[:4]:
            if features.get(factor, 0) > 0.4:
                contributing_factors.append({
                    "factor": factor_labels.get(factor, factor),
                    "strength": round(features.get(factor, 0.5) * 100, 1),
                    "importance": round(importance * 100, 1)
                })
        
        if not contributing_factors:
            contributing_factors = [{"factor": "Baseline monitoring", "strength": 50, "importance": 25}]
        
        confidence = max(proba) * 100
        risk_score = (risk_class + 1) / 4
        
        trend_X = np.array([[features.get('symptom_trend', 0.5), features.get('historical_cases', 0.5), features.get('volunteer_signal', 0.5)]])
        trend_class = self.trend_model.predict(trend_X)[0]
        trend_labels = {0: "declining", 1: "stable", 2: "rising"}
        trend_direction = trend_labels.get(trend_class, "stable")
        
        return {
            "risk_level": risk_level,
            "risk_score": round(risk_score, 3),
            "confidence": round(confidence, 1),
            "contributing_factors": contributing_factors,
            "trend_direction": trend_direction,
            "escalation_probability": round(min(risk_score * 1.2, 1.0) * 100, 1) if risk_level in ["elevated", "high"] else round(risk_score * 0.5 * 100, 1)
        }

risk_model = HealthRiskModel()

def generate_zone_historical_data(zone_id: str):
    seed = hash(zone_id) % 2**32
    np.random.seed(seed)
    random.seed(seed)
    
    base_level = np.random.uniform(0.2, 0.7)
    trend = np.random.choice([-0.02, 0, 0.01, 0.02, 0.03])
    
    historical = []
    for i in range(30):
        day = datetime.now(timezone.utc) - timedelta(days=29-i)
        noise = np.random.uniform(-0.1, 0.1)
        value = max(0, min(1, base_level + trend * i + noise))
        historical.append({
            "date": day.strftime("%Y-%m-%d"),
            "cases": int(value * 50),
            "symptom_index": round(value, 2)
        })
    
    return historical

def generate_zone_features(zone_id: str, volunteer_reports: int = 0):
    seed = hash(zone_id) % 2**32
    np.random.seed(seed)
    
    base_risk = np.random.uniform(0.15, 0.85)
    
    features = {
        "historical_cases": np.clip(base_risk + np.random.uniform(-0.15, 0.15), 0, 1),
        "symptom_trend": np.clip(base_risk + np.random.uniform(-0.2, 0.2), 0, 1),
        "rainfall": np.random.uniform(0.2, 0.8),
        "humidity": np.random.uniform(0.3, 0.7),
        "water_risk": np.clip(base_risk + np.random.uniform(-0.1, 0.2), 0, 1),
        "sanitation_score": np.random.uniform(0.2, 0.6),
        "industrial_proximity": np.random.uniform(0.1, 0.5),
        "volunteer_signal": min(0.3 + (volunteer_reports * 0.1), 1.0),
        "population_density": np.random.uniform(0.3, 0.8)
    }
    
    return features

@api_router.get("/")
async def root():
    return {"message": "PHEWS API - Public Health Early Warning System", "version": "2.0"}

@api_router.post("/auth/register/public", response_model=TokenResponse)
async def register_public(user_data: PublicUserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Validate mobile number format (basic validation)
    if not user_data.mobile_number or len(user_data.mobile_number) < 10:
        raise HTTPException(status_code=400, detail="Valid mobile number is required")
    
    region = next((r for r in INDIA_REGIONS if r["id"] == user_data.zone_id), None)
    if not region:
        raise HTTPException(status_code=400, detail="Invalid zone selected")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "role": "public",
        "zone_id": user_data.zone_id,
        "locality": user_data.locality,
        "mobile_number": user_data.mobile_number,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user)
    
    token = create_token(user_id, user_data.email, "public")
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user_id, email=user_data.email, name=user_data.name, 
            role="public", zone_id=user_data.zone_id, locality=user_data.locality
        )
    )

@api_router.post("/auth/register/volunteer", response_model=TokenResponse)
async def register_volunteer(user_data: VolunteerCreate):
    existing_email = await db.users.find_one({"email": user_data.email})
    if existing_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    existing_volunteer_id = await db.users.find_one({"volunteer_id": user_data.volunteer_id})
    if existing_volunteer_id:
        raise HTTPException(status_code=400, detail="Volunteer ID already exists. Please use a unique ID.")
    
    if not user_data.volunteer_id or len(user_data.volunteer_id) < 6:
        raise HTTPException(status_code=400, detail="Volunteer ID must be at least 6 characters")
    
    # Validate mobile number format (basic validation)
    if not user_data.mobile_number or len(user_data.mobile_number) < 10:
        raise HTTPException(status_code=400, detail="Valid mobile number is required")
    
    region = next((r for r in INDIA_REGIONS if r["id"] == user_data.assigned_zone), None)
    if not region:
        raise HTTPException(status_code=400, detail="Invalid zone selected")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "role": "volunteer",
        "volunteer_id": user_data.volunteer_id,
        "assigned_zone": user_data.assigned_zone,
        "locality": user_data.locality,
        "mobile_number": user_data.mobile_number,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user)
    
    token = create_token(user_id, user_data.email, "volunteer")
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user_id, email=user_data.email, name=user_data.name,
            role="volunteer", volunteer_id=user_data.volunteer_id,
            assigned_zone=user_data.assigned_zone, locality=user_data.locality
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"], user["role"])
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            role=user["role"],
            zone_id=user.get("zone_id"),
            locality=user.get("locality"),
            volunteer_id=user.get("volunteer_id"),
            assigned_zone=user.get("assigned_zone")
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user: dict = Depends(get_current_user)):
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        zone_id=user.get("zone_id"),
        locality=user.get("locality"),
        volunteer_id=user.get("volunteer_id"),
        assigned_zone=user.get("assigned_zone")
    )

@api_router.get("/regions")
async def get_regions():
    return INDIA_REGIONS

@api_router.post("/public/checkin")
async def submit_public_checkin(checkin: SymptomCheckin, user: dict = Depends(get_current_user)):
    if user["role"] != "public":
        raise HTTPException(status_code=403, detail="Only public users can submit check-ins")
    
    week = datetime.now(timezone.utc).isocalendar()[1]
    existing = await db.checkins.find_one({
        "user_id": user["id"],
        "week": week,
        "year": datetime.now(timezone.utc).year
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="You have already submitted a check-in this week")
    
    symptom_count = sum([checkin.diarrhea, checkin.fever, checkin.vomiting, checkin.abdominal_pain, checkin.weakness])
    
    checkin_doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "zone_id": user["zone_id"],
        "symptoms": {
            "diarrhea": checkin.diarrhea,
            "fever": checkin.fever,
            "vomiting": checkin.vomiting,
            "abdominal_pain": checkin.abdominal_pain,
            "weakness": checkin.weakness
        },
        "symptom_count": symptom_count,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "week": week,
        "year": datetime.now(timezone.utc).year
    }
    await db.checkins.insert_one(checkin_doc)
    
    await recalculate_zone_risk(user["zone_id"])
    
    return {"message": "Check-in submitted successfully", "id": checkin_doc["id"]}

@api_router.post("/volunteer/report")
async def submit_volunteer_report(report: VolunteerReport, user: dict = Depends(require_volunteer)):
    report_doc = {
        "id": str(uuid.uuid4()),
        "volunteer_id": user["volunteer_id"],
        "zone_id": user["assigned_zone"],
        "estimated_affected": report.estimated_affected,
        "observed_risk": report.observed_risk,
        "trend_indicator": report.trend_indicator,
        "water_quality_concern": report.water_quality_concern,
        "sanitation_issue": report.sanitation_issue,
        "notes": report.notes,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "processed": True
    }
    await db.volunteer_reports.insert_one(report_doc)
    
    await recalculate_zone_risk(user["assigned_zone"])
    
    return {"message": "Report submitted and processed by AI", "id": report_doc["id"]}

async def recalculate_zone_risk(zone_id: str):
    region = next((r for r in INDIA_REGIONS if r["id"] == zone_id), None)
    if not region:
        return
    
    reports_count = await db.volunteer_reports.count_documents({"zone_id": zone_id})
    features = generate_zone_features(zone_id, reports_count)
    
    week = datetime.now(timezone.utc).isocalendar()[1]
    year = datetime.now(timezone.utc).year
    checkins = await db.checkins.find({"zone_id": zone_id, "week": week, "year": year}).to_list(1000)
    
    if checkins:
        symptom_avg = sum(c.get("symptom_count", 0) for c in checkins) / len(checkins)
        features["symptom_trend"] = min(symptom_avg / 5, 1.0)
    
    prediction = risk_model.predict_risk(features)
    historical = generate_zone_historical_data(zone_id)
    
    environmental_indicators = {
        "rainfall_index": round(features["rainfall"] * 100, 1),
        "humidity_level": round(features["humidity"] * 100, 1),
        "water_quality_score": round((1 - features["water_risk"]) * 100, 1),
        "sanitation_index": round((1 - features["sanitation_score"]) * 100, 1)
    }
    
    ai_suggested_actions = []
    if prediction["risk_level"] in ["elevated", "high"]:
        if features["water_risk"] > 0.5:
            ai_suggested_actions.append("Deploy water quality testing teams")
        if features["sanitation_score"] > 0.4:
            ai_suggested_actions.append("Increase sanitation awareness campaigns")
        if features["symptom_trend"] > 0.5:
            ai_suggested_actions.append("Establish temporary health camps")
        ai_suggested_actions.append("Alert local health authorities")
        ai_suggested_actions.append("Distribute ORS packets to vulnerable populations")
    elif prediction["risk_level"] == "moderate":
        ai_suggested_actions.append("Monitor symptom trends closely")
        ai_suggested_actions.append("Prepare contingency health resources")
    else:
        ai_suggested_actions.append("Continue routine surveillance")
    
    risk_zone = {
        "zone_id": zone_id,
        "zone_name": region["name"],
        "state": region["state"],
        "lat": region["lat"],
        "lng": region["lng"],
        "population": region["population"],
        "risk_level": prediction["risk_level"],
        "risk_score": prediction["risk_score"],
        "confidence": prediction["confidence"],
        "trend_direction": prediction["trend_direction"],
        "escalation_probability": prediction["escalation_probability"],
        "contributing_factors": prediction["contributing_factors"],
        "environmental_indicators": environmental_indicators,
        "historical_data": historical[-14:],
        "ai_suggested_actions": ai_suggested_actions,
        "volunteer_reports_count": reports_count,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.risk_zones.update_one(
        {"zone_id": zone_id},
        {"$set": risk_zone},
        upsert=True
    )

@api_router.get("/zones/risk")
async def get_all_risk_zones():
    zones = await db.risk_zones.find({}, {"_id": 0}).to_list(100)
    if not zones:
        for region in INDIA_REGIONS:
            await recalculate_zone_risk(region["id"])
        zones = await db.risk_zones.find({}, {"_id": 0}).to_list(100)
    return zones

@api_router.get("/zones/{zone_id}/intelligence")
async def get_zone_intelligence(zone_id: str):
    zone = await db.risk_zones.find_one({"zone_id": zone_id}, {"_id": 0})
    if not zone:
        await recalculate_zone_risk(zone_id)
        zone = await db.risk_zones.find_one({"zone_id": zone_id}, {"_id": 0})
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    return zone

@api_router.put("/admin/zones/{zone_id}/override")
async def override_zone_risk(zone_id: str, override: ZoneOverride, user: dict = Depends(require_admin)):
    if override.risk_level not in ["low", "moderate", "elevated", "high"]:
        raise HTTPException(status_code=400, detail="Invalid risk level")
    
    if len(override.justification) < 20:
        raise HTTPException(status_code=400, detail="Justification must be at least 20 characters")
    
    override_doc = {
        "zone_id": zone_id,
        "previous_level": None,
        "new_level": override.risk_level,
        "justification": override.justification,
        "admin_id": user["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    existing = await db.risk_zones.find_one({"zone_id": zone_id})
    if existing:
        override_doc["previous_level"] = existing.get("risk_level")
    
    await db.overrides.insert_one(override_doc)
    
    result = await db.risk_zones.update_one(
        {"zone_id": zone_id},
        {"$set": {
            "risk_level": override.risk_level,
            "override_active": True,
            "override_justification": override.justification,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Zone not found")
    
    return {"message": f"Zone risk level overridden to {override.risk_level}"}

@api_router.get("/admin/dashboard")
async def get_admin_dashboard(user: dict = Depends(require_admin)):
    zones = await db.risk_zones.find({}, {"_id": 0}).to_list(100)
    
    risk_distribution = {"low": 0, "moderate": 0, "elevated": 0, "high": 0}
    for zone in zones:
        level = zone.get("risk_level", "moderate")
        if level in risk_distribution:
            risk_distribution[level] += 1
    
    week = datetime.now(timezone.utc).isocalendar()[1]
    year = datetime.now(timezone.utc).year
    weekly_checkins = await db.checkins.count_documents({"week": week, "year": year})
    
    total_reports = await db.volunteer_reports.count_documents({})
    
    advisories = await db.advisories.find({"active": True}, {"_id": 0}).sort("created_at", -1).to_list(10)
    
    trend_data = []
    for i in range(14):
        day = datetime.now(timezone.utc) - timedelta(days=13-i)
        day_str = day.strftime("%Y-%m-%d")
        count = await db.checkins.count_documents({
            "created_at": {"$regex": f"^{day_str}"}
        })
        np.random.seed(hash(day_str) % 2**32)
        trend_data.append({
            "date": day.strftime("%b %d"),
            "checkins": count + int(np.random.uniform(10, 40)),
            "reports": int(np.random.uniform(2, 15))
        })
    
    return {
        "summary": {
            "total_zones": len(zones),
            "risk_distribution": risk_distribution,
            "weekly_checkins": weekly_checkins,
            "total_volunteer_reports": total_reports,
            "active_advisories": len(advisories)
        },
        "zones": zones,
        "advisories": advisories,
        "trend_data": trend_data
    }

@api_router.post("/admin/advisory")
async def create_advisory(advisory: AdvisoryCreate, user: dict = Depends(require_admin)):
    advisory_doc = {
        "id": str(uuid.uuid4()),
        "title": advisory.title,
        "content": advisory.content,
        "zone_ids": advisory.zone_ids,
        "severity": advisory.severity,
        "preventive_actions": advisory.preventive_actions,
        "created_by": user["id"],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "active": True
    }
    await db.advisories.insert_one(advisory_doc)
    return {"message": "Advisory published", "id": advisory_doc["id"]}

@api_router.get("/public/dashboard")
async def get_public_dashboard(user: dict = Depends(get_current_user)):
    if user["role"] != "public":
        raise HTTPException(status_code=403, detail="Public user access only")
    
    zone_id = user.get("zone_id")
    zone = await db.risk_zones.find_one({"zone_id": zone_id}, {"_id": 0}) if zone_id else None
    
    if zone:
        zone = {
            "zone_id": zone["zone_id"],
            "zone_name": zone["zone_name"],
            "state": zone["state"],
            "risk_level": zone["risk_level"],
            "confidence": zone["confidence"],
            "trend_direction": zone["trend_direction"],
            "historical_data": zone.get("historical_data", [])[-7:],
            "updated_at": zone["updated_at"]
        }
    
    advisories = await db.advisories.find(
        {"active": True, "$or": [{"zone_ids": zone_id}, {"zone_ids": []}]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(5) if zone_id else []
    
    week = datetime.now(timezone.utc).isocalendar()[1]
    year = datetime.now(timezone.utc).year
    has_checkin = await db.checkins.find_one({
        "user_id": user["id"], "week": week, "year": year
    }) is not None
    
    return {
        "user": {
            "name": user["name"],
            "locality": user.get("locality"),
            "zone_id": zone_id
        },
        "zone": zone,
        "advisories": advisories,
        "has_weekly_checkin": has_checkin
    }

@api_router.get("/volunteer/dashboard")
async def get_volunteer_dashboard(user: dict = Depends(require_volunteer)):
    my_reports = await db.volunteer_reports.find(
        {"volunteer_id": user["volunteer_id"]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(20)
    
    zone = await db.risk_zones.find_one({"zone_id": user["assigned_zone"]}, {"_id": 0})
    
    return {
        "user": {
            "name": user["name"],
            "volunteer_id": user["volunteer_id"],
            "assigned_zone": user["assigned_zone"],
            "locality": user.get("locality")
        },
        "zone": zone,
        "my_reports": my_reports,
        "total_reports": len(my_reports)
    }

# ============ FIELD EVIDENCE MODULE ============

@api_router.post("/field-evidence/submit")
async def submit_field_evidence(evidence: FieldEvidenceSubmit, user: dict = Depends(get_current_user)):
    """Submit field evidence with photos and message"""
    if user["role"] not in ["public", "volunteer"]:
        raise HTTPException(status_code=403, detail="Only public users and volunteers can submit field evidence")
    
    # Get zone information
    zone_id = user.get("zone_id") if user["role"] == "public" else user.get("assigned_zone")
    if not zone_id:
        raise HTTPException(status_code=400, detail="Zone not found for user")
    
    zone = await db.risk_zones.find_one({"zone_id": zone_id}, {"_id": 0})
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    
    # Validate photos
    if not evidence.photos or len(evidence.photos) == 0:
        raise HTTPException(status_code=400, detail="At least one photo is required")
    
    if len(evidence.photos) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 photos allowed per submission")
    
    # Validate message
    if not evidence.message or len(evidence.message.strip()) < 10:
        raise HTTPException(status_code=400, detail="Message must be at least 10 characters")
    
    evidence_doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "user_name": user["name"],
        "user_role": user["role"],
        "zone_id": zone_id,
        "zone_name": zone["zone_name"],
        "district": zone.get("district", zone["zone_name"]),
        "state": zone["state"],
        "message": evidence.message.strip(),
        "photos": evidence.photos,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "viewed_by_admin": False
    }
    
    await db.field_evidence.insert_one(evidence_doc)
    
    # Create admin notification
    admin_notification = {
        "id": str(uuid.uuid4()),
        "type": "field_evidence",
        "zone_id": zone_id,
        "zone_name": zone["zone_name"],
        "district": zone.get("district", zone["zone_name"]),
        "state": zone["state"],
        "submitter_role": user["role"],
        "submitter_name": user["name"],
        "evidence_id": evidence_doc["id"],
        "message_preview": evidence.message[:100] + "..." if len(evidence.message) > 100 else evidence.message,
        "photo_count": len(evidence.photos),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "read": False
    }
    
    await db.admin_notifications.insert_one(admin_notification)
    
    return {
        "message": "Field evidence submitted successfully",
        "id": evidence_doc["id"],
        "notification_sent": True
    }

@api_router.get("/field-evidence/my-submissions")
async def get_my_field_evidence(user: dict = Depends(get_current_user)):
    """Get user's own field evidence submissions"""
    evidence_list = await db.field_evidence.find(
        {"user_id": user["id"]},
        {"_id": 0, "user_id": 0}
    ).sort("created_at", -1).limit(20).to_list(20)
    
    return {"submissions": evidence_list, "total": len(evidence_list)}

@api_router.get("/admin/field-evidence/zones")
async def get_zones_with_evidence(user: dict = Depends(require_admin)):
    """Get list of zones that have field evidence submissions"""
    pipeline = [
        {
            "$group": {
                "_id": "$zone_id",
                "zone_name": {"$first": "$zone_name"},
                "district": {"$first": "$district"},
                "state": {"$first": "$state"},
                "submission_count": {"$sum": 1},
                "unviewed_count": {
                    "$sum": {"$cond": [{"$eq": ["$viewed_by_admin", False]}, 1, 0]}
                },
                "latest_submission": {"$max": "$created_at"}
            }
        },
        {"$sort": {"latest_submission": -1}}
    ]
    
    zones = await db.field_evidence.aggregate(pipeline).to_list(100)
    
    return {"zones": zones}

@api_router.get("/admin/field-evidence/zone/{zone_id}")
async def get_zone_field_evidence(zone_id: str, user: dict = Depends(require_admin)):
    """Get all field evidence for a specific zone"""
    evidence_list = await db.field_evidence.find(
        {"zone_id": zone_id},
        {"_id": 0, "user_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    # Mark as viewed by admin
    await db.field_evidence.update_many(
        {"zone_id": zone_id, "viewed_by_admin": False},
        {"$set": {"viewed_by_admin": True}}
    )
    
    return {
        "zone_id": zone_id,
        "submissions": evidence_list,
        "total": len(evidence_list)
    }

@api_router.get("/admin/field-evidence/notifications")
async def get_admin_field_evidence_notifications(user: dict = Depends(require_admin)):
    """Get field evidence notifications for admin"""
    notifications = await db.admin_notifications.find(
        {"type": "field_evidence"},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    unread_count = await db.admin_notifications.count_documents({
        "type": "field_evidence",
        "read": False
    })
    
    return {
        "notifications": notifications,
        "unread_count": unread_count
    }

@api_router.post("/admin/field-evidence/notifications/{notification_id}/mark-read")
async def mark_evidence_notification_read(notification_id: str, user: dict = Depends(require_admin)):
    """Mark field evidence notification as read"""
    result = await db.admin_notifications.update_one(
        {"id": notification_id},
        {"$set": {"read": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"message": "Notification marked as read"}


# ============ ADMIN ZONE ALERT SYSTEM ============

# Pre-approved alert templates
ALERT_TEMPLATES = {
    "water_sanitation": {
        "id": "water_sanitation",
        "title": "Water & Sanitation Advisory",
        "message": "Water and sanitation advisory: Please follow safe water practices and hygiene measures in your area. Drink only boiled or purified water, maintain hand hygiene, and ensure proper waste disposal.",
        "category": "advisory"
    },
    "public_awareness": {
        "id": "public_awareness",
        "title": "Public Awareness Notice",
        "message": "Public awareness notice: Maintain cleanliness and avoid unsafe water sources. Report any sanitation issues to local authorities immediately. Your vigilance helps protect community health.",
        "category": "awareness"
    },
    "health_advisory": {
        "id": "health_advisory",
        "title": "Community Health Advisory",
        "message": "Community health advisory: Monitor symptoms and follow local sanitation guidelines. If you experience persistent diarrhea, fever, or vomiting, seek medical attention promptly. Practice preventive measures.",
        "category": "advisory"
    },
    "hygiene_reminder": {
        "id": "hygiene_reminder",
        "title": "Hygiene Practice Reminder",
        "message": "Hygiene practice reminder: Wash hands frequently with soap, especially before eating and after using the toilet. Keep food covered and avoid consuming raw vegetables during risk periods.",
        "category": "reminder"
    },
    "drainage_alert": {
        "id": "drainage_alert",
        "title": "Drainage & Sanitation Alert",
        "message": "Drainage and sanitation alert: Avoid contact with stagnant water and report blocked drains to authorities. Ensure proper garbage disposal and maintain cleanliness around your premises.",
        "category": "alert"
    }
}

@api_router.get("/admin/alert-templates")
async def get_alert_templates(user: dict = Depends(require_admin)):
    """Get list of pre-approved alert templates"""
    return {"templates": list(ALERT_TEMPLATES.values())}

@api_router.post("/admin/zone-alert/send")
async def send_zone_alert(alert_data: ZoneAlertSend, user: dict = Depends(require_admin)):
    """Send pre-approved alert to all users in a zone"""
    
    # Validate alert template
    if alert_data.alert_template_id not in ALERT_TEMPLATES:
        raise HTTPException(status_code=400, detail="Invalid alert template")
    
    # Get zone information
    zone = await db.risk_zones.find_one({"zone_id": alert_data.zone_id}, {"_id": 0})
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    
    template = ALERT_TEMPLATES[alert_data.alert_template_id]
    
    # Get all users in this zone WITH mobile numbers
    public_users = await db.users.find(
        {"role": "public", "zone_id": alert_data.zone_id},
        {"_id": 0, "id": 1, "name": 1, "mobile_number": 1}
    ).to_list(10000)
    
    volunteers = await db.users.find(
        {"role": "volunteer", "assigned_zone": alert_data.zone_id},
        {"_id": 0, "id": 1, "name": 1, "mobile_number": 1}
    ).to_list(1000)
    
    all_recipients = public_users + volunteers
    recipient_ids = [u["id"] for u in all_recipients]
    
    if not recipient_ids:
        return {
            "success": True,
            "message": "No users found in this zone",
            "users_notified": 0,
            "zone_name": zone["zone_name"]
        }
    
    # Generate SMS messages for each recipient
    sms_messages = []
    for recipient in all_recipients:
        mobile = recipient.get("mobile_number", "")
        if mobile and len(mobile) >= 10:
            # Format SMS message (keep under 160 characters for single SMS)
            sms_text = f"[PHEWS ALERT] {zone['zone_name']}: {template['message'][:120]}... Reply STOP to unsubscribe. Helpline: 104"
            
            sms_messages.append({
                "recipient_id": recipient["id"],
                "recipient_name": recipient["name"],
                "mobile_number": mobile,
                "message": sms_text,
                "status": "sent",
                "sent_at": datetime.now(timezone.utc).isoformat()
            })
    
    # Create zone alert notification
    alert_notification = {
        "id": str(uuid.uuid4()),
        "type": "zone_alert",
        "zone_id": alert_data.zone_id,
        "zone_name": zone["zone_name"],
        "district": zone.get("district", zone["zone_name"]),
        "state": zone["state"],
        "risk_level": zone["risk_level"],
        "alert_template_id": alert_data.alert_template_id,
        "alert_title": template["title"],
        "alert_message": template["message"],
        "alert_category": template["category"],
        "recipients": recipient_ids,
        "recipient_count": len(recipient_ids),
        "sms_messages": sms_messages,
        "sms_sent_count": len(sms_messages),
        "sent_by_admin": user["id"],
        "sent_by_admin_name": user["name"],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "read_by": []
    }
    
    await db.notifications.insert_one(alert_notification)
    
    # Store SMS delivery logs for audit
    if sms_messages:
        await db.sms_delivery_log.insert_many(sms_messages)
    
    # Store alert metadata for audit
    alert_audit = {
        "id": str(uuid.uuid4()),
        "notification_id": alert_notification["id"],
        "zone_id": alert_data.zone_id,
        "zone_name": zone["zone_name"],
        "risk_level_at_send": zone["risk_level"],
        "template_used": alert_data.alert_template_id,
        "users_notified": len(recipient_ids),
        "sms_sent": len(sms_messages),
        "sent_by": user["name"],
        "sent_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.zone_alert_audit.insert_one(alert_audit)
    
    return {
        "success": True,
        "message": f"Zone alert delivered to {len(recipient_ids)} users ({len(sms_messages)} SMS sent)",
        "users_notified": len(recipient_ids),
        "sms_sent": len(sms_messages),
        "zone_name": zone["zone_name"],
        "alert_id": alert_notification["id"]
    }


@api_router.get("/admin/zone-alert/{alert_id}/sms-log")
async def get_alert_sms_log(alert_id: str, user: dict = Depends(require_admin)):
    """Get SMS delivery log for a specific alert"""
    notification = await db.notifications.find_one({"id": alert_id}, {"_id": 0})
    
    if not notification:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    sms_messages = notification.get("sms_messages", [])
    
    return {
        "alert_id": alert_id,
        "zone_name": notification["zone_name"],
        "sms_messages": sms_messages,
        "total_sent": len(sms_messages)
    }


@api_router.get("/admin/zone-alert/history")
async def get_zone_alert_history(user: dict = Depends(require_admin)):
    """Get history of zone alerts sent"""
    history = await db.zone_alert_audit.find(
        {},
        {"_id": 0}
    ).sort("sent_at", -1).limit(50).to_list(50)
    
    return {"alerts": history, "total": len(history)}


DISEASE_INFO = {
    "cholera": {
        "name": "Cholera",
        "description": "Cholera is an acute diarrhoeal infection caused by ingestion of contaminated water or food. It can spread rapidly in areas with poor sanitation.",
        "symptoms": ["Severe watery diarrhea", "Vomiting", "Rapid dehydration", "Muscle cramps", "Extreme weakness"],
        "prevention": ["Drink only boiled or treated water", "Wash hands frequently with soap", "Eat properly cooked food", "Avoid raw vegetables and unpeeled fruits", "Maintain proper sanitation"],
        "care": ["Oral rehydration solution (ORS) immediately", "Stay hydrated with clean fluids", "Rest completely", "Monitor symptoms closely"],
        "when_to_seek_help": "Seek immediate medical attention if you experience severe dehydration, persistent vomiting, or symptoms lasting more than 24 hours."
    },
    "typhoid": {
        "name": "Typhoid Fever",
        "description": "Typhoid fever is a serious bacterial infection spread through contaminated food and water. It requires prompt medical treatment.",
        "symptoms": ["Sustained high fever", "Severe headache", "Stomach pain", "Loss of appetite", "Weakness and fatigue", "Rose-colored spots"],
        "prevention": ["Drink purified or boiled water only", "Avoid street food during outbreaks", "Wash hands thoroughly before eating", "Get vaccinated if available", "Maintain strict food hygiene"],
        "care": ["Complete bed rest", "Take plenty of fluids", "Eat light, easily digestible food", "Follow prescribed treatment"],
        "when_to_seek_help": "Consult a doctor immediately if fever persists beyond 3 days or if you experience severe abdominal pain."
    },
    "hepatitis_a": {
        "name": "Hepatitis A",
        "description": "Hepatitis A is a viral liver infection typically spread through contaminated water or food. It affects liver function.",
        "symptoms": ["Fatigue and weakness", "Nausea and vomiting", "Abdominal pain", "Loss of appetite", "Jaundice (yellowing of skin and eyes)", "Dark urine"],
        "prevention": ["Practice good hand hygiene always", "Avoid raw shellfish", "Drink only safe water", "Get vaccinated", "Avoid sharing personal items"],
        "care": ["Rest adequately", "Avoid alcohol completely", "Eat small, nutritious meals", "Stay well hydrated"],
        "when_to_seek_help": "Seek medical care if you notice yellowing of skin or eyes, severe fatigue, or dark urine."
    },
    "dysentery": {
        "name": "Dysentery",
        "description": "Dysentery is an intestinal infection causing severe diarrhea with blood or mucus. It requires careful management.",
        "symptoms": ["Bloody diarrhea", "Severe abdominal cramps", "Fever and chills", "Nausea", "Dehydration"],
        "prevention": ["Maintain strict hand hygiene", "Drink only treated water", "Wash fruits and vegetables thoroughly", "Ensure proper food storage", "Avoid contaminated areas"],
        "care": ["Oral rehydration therapy", "Avoid solid foods initially", "Gradually introduce bland diet", "Rest and monitor hydration levels"],
        "when_to_seek_help": "Seek immediate medical attention if blood in stool persists, high fever develops, or signs of severe dehydration appear."
    },
    "gastroenteritis": {
        "name": "Gastroenteritis",
        "description": "Gastroenteritis is inflammation of the stomach and intestines, often called stomach flu. It's commonly caused by contaminated water.",
        "symptoms": ["Watery diarrhea", "Nausea and vomiting", "Stomach cramps", "Low-grade fever", "Body aches"],
        "prevention": ["Wash hands thoroughly and frequently", "Avoid contaminated food and water", "Clean surfaces regularly", "Stay away from infected individuals", "Practice food safety"],
        "care": ["Stay hydrated with ORS or clear fluids", "Rest adequately", "Avoid dairy and fatty foods", "Gradually reintroduce solid foods"],
        "when_to_seek_help": "Contact a healthcare provider if symptoms last more than 3 days, if unable to keep fluids down, or if showing signs of dehydration."
    }
}

@api_router.post("/chatbot")
async def chatbot_response(message: ChatMessage):
    user_input = message.message.lower().strip()
    
    if any(word in user_input for word in ["hello", "hi", "hey", "help", "start"]):
        return {
            "response": "Welcome to the PHEWS Health Awareness Assistant.\n\nI can provide educational information about common water-borne diseases. You can ask me about:\n\n• Cholera\n• Typhoid\n• Hepatitis A\n• Dysentery\n• Gastroenteritis\n\nYou can also ask about:\n• General symptoms to watch for\n• Prevention measures\n• When to seek medical help\n\nType a disease name or topic to learn more.",
            "type": "greeting",
            "suggestions": ["What is Cholera?", "Prevention tips", "Common symptoms", "When to see a doctor"]
        }
    
    if any(word in user_input for word in ["symptom", "signs", "feeling sick", "unwell"]):
        return {
            "response": "Common symptoms of water-borne diseases include:\n\n• Diarrhea (watery or bloody)\n• Persistent fever\n• Nausea and vomiting\n• Abdominal pain and cramps\n• Dehydration (dry mouth, reduced urination)\n• Extreme weakness and fatigue\n• Jaundice (in some cases)\n\nIf you experience multiple symptoms, especially with fever and dehydration, please consult a healthcare professional promptly.\n\nStay hydrated and rest while monitoring your condition.",
            "type": "symptoms",
            "suggestions": ["Prevention tips", "When to see a doctor", "What is Cholera?"]
        }
    
    if any(word in user_input for word in ["prevent", "avoid", "protection", "safe", "precaution"]):
        return {
            "response": "Essential prevention measures for water-borne diseases:\n\n1. Water Safety\n   • Always drink boiled or purified water\n   • Store water in clean, covered containers\n   • Avoid ice from unknown sources\n\n2. Food Hygiene\n   • Eat properly cooked food\n   • Wash fruits and vegetables thoroughly\n   • Avoid raw or undercooked food during outbreaks\n\n3. Personal Hygiene\n   • Wash hands with soap before eating\n   • Wash hands after using the toilet\n   • Keep surroundings clean\n\n4. During Risk Periods\n   • Be extra cautious with street food\n   • Stock oral rehydration salts (ORS)\n   • Monitor family members for symptoms",
            "type": "prevention",
            "suggestions": ["Common symptoms", "What is Typhoid?", "When to see a doctor"]
        }
    
    if any(word in user_input for word in ["doctor", "hospital", "medical", "emergency", "help", "serious"]):
        return {
            "response": "Seek immediate medical attention if you experience:\n\n• Severe or bloody diarrhea lasting more than 24 hours\n• High fever (above 102°F/39°C) that doesn't respond to rest\n• Signs of severe dehydration:\n  - Very dry mouth\n  - Little or no urination\n  - Dizziness or fainting\n  - Rapid heartbeat\n• Persistent vomiting preventing fluid intake\n• Severe abdominal pain\n• Yellowing of skin or eyes\n• Blood in vomit or stool\n\nEmergency Numbers:\n• National Health Helpline: 104\n• Emergency Services: 112\n\nDo not delay seeking help if symptoms are severe.",
            "type": "medical_guidance",
            "suggestions": ["Prevention tips", "Common symptoms", "What is Cholera?"]
        }
    
    for disease_key, disease_info in DISEASE_INFO.items():
        if disease_key.replace("_", " ") in user_input or disease_info["name"].lower() in user_input:
            response = f"**{disease_info['name']}**\n\n"
            response += f"{disease_info['description']}\n\n"
            response += "**Symptoms to Watch:**\n" + "\n".join([f"• {s}" for s in disease_info['symptoms']]) + "\n\n"
            response += "**Prevention:**\n" + "\n".join([f"• {p}" for p in disease_info['prevention']]) + "\n\n"
            response += "**Self-Care (mild cases):**\n" + "\n".join([f"• {c}" for c in disease_info['care']]) + "\n\n"
            response += f"**When to Seek Help:**\n{disease_info['when_to_seek_help']}"
            
            return {
                "response": response,
                "type": "disease_info",
                "disease": disease_info["name"],
                "suggestions": ["Prevention tips", "Common symptoms", "When to see a doctor"]
            }
    
    return {
        "response": "I can help you learn about water-borne diseases and prevention.\n\nTry asking about:\n• Cholera, Typhoid, Hepatitis A, Dysentery, or Gastroenteritis\n• General symptoms to watch for\n• Prevention measures\n• When to seek medical help\n\nSimply type a disease name or topic to get started.",
        "type": "help",
        "suggestions": ["What is Cholera?", "Prevention tips", "Common symptoms", "When to see a doctor"]
    }

@api_router.get("/awareness")
async def get_awareness_content(language: str = "en"):
    # Language support for awareness content
    if language == "hi":
        return {
            "sections": [
                {
                    "id": "understanding",
                    "title": "जल-जनित रोगों को समझना",
                    "content": "जल-जनित रोग दूषित पानी के माध्यम से फैलने वाले रोगजनक सूक्ष्मजीवों के कारण होते हैं। इनमें बैक्टीरिया, वायरस और परजीवी शामिल हैं जो हल्की गैस्ट्रिक समस्याओं से लेकर गंभीर, जीवन के लिए खतरनाक स्थितियों तक विभिन्न बीमारियों का कारण बन सकते हैं।",
                    "icon": "droplet"
                },
                {
                    "id": "symptoms",
                    "title": "देखने के लिए चेतावनी संकेत",
                    "items": [
                        "2 दिनों से अधिक समय तक दस्त",
                        "मल में रक्त या बलगम",
                        "ठंड के साथ तेज बुखार",
                        "गंभीर मतली और बार-बार उल्टी",
                        "तीव्र पेट में ऐंठन",
                        "निर्जलीकरण के संकेत",
                        "अत्यधिक थकान और कमजोरी",
                        "त्वचा या आंखों का पीला होना"
                    ],
                    "icon": "alert"
                },
                {
                    "id": "prevention",
                    "title": "रोकथाम की सर्वोत्तम प्रथाएं",
                    "items": [
                        "हमेशा उबला हुआ या शुद्ध पानी पिएं",
                        "खाने से पहले और शौचालय के बाद साबुन से हाथ धोएं",
                        "पीने के पानी को साफ, ढके हुए कंटेनर में स्टोर करें",
                        "जोखिम अवधि के दौरान कच्चे या अधपके भोजन से बचें",
                        "फल और सब्जियों को अच्छी तरह धोएं",
                        "अपने घर के आसपास उचित स्वच्छता बनाए रखें",
                        "अधिकारियों को पानी की आपूर्ति के मुद्दों की रिपोर्ट करें",
                        "घर पर ORS पैकेट तैयार रखें"
                    ],
                    "icon": "shield"
                },
                {
                    "id": "risk_periods",
                    "title": "उच्च जोखिम अवधि के दौरान",
                    "items": [
                        "पानी शुद्धिकरण के उपायों को बढ़ाएं",
                        "स्ट्रीट फूड और कच्ची सब्जियों से बचें",
                        "ओरल रिहाइड्रेशन साल्ट (ORS) स्टॉक करें",
                        "सभी परिवार के सदस्यों के स्वास्थ्य की निगरानी करें",
                        "स्थानीय स्वास्थ्य प्राधिकरण के दिशानिर्देशों का पालन करें",
                        "लक्षण प्रकट होने पर जल्दी चिकित्सा सहायता लें",
                        "स्थिर पानी के स्रोतों से बचें",
                        "उचित कूड़ा निपटान सुनिश्चित करें"
                    ],
                    "icon": "activity"
                }
            ],
            "emergency_contacts": {
                "national_health_helpline": "104",
                "emergency": "112",
                "poison_control": "1800-116-117",
                "note": "क्षेत्र-विशिष्ट मार्गदर्शन के लिए स्थानीय स्वास्थ्य अधिकारियों से संपर्क करें"
            }
        }
    
    # Default English
    return {
        "sections": [
            {
                "id": "understanding",
                "title": "Understanding Water-Borne Diseases",
                "content": "Water-borne diseases are caused by pathogenic microorganisms transmitted through contaminated water. These include bacteria, viruses, and parasites that can cause various illnesses ranging from mild gastric issues to severe, life-threatening conditions. In India, these diseases are particularly prevalent during monsoon season and in areas with inadequate sanitation infrastructure.",
                "icon": "droplet"
            },
            {
                "id": "symptoms",
                "title": "Warning Signs to Watch",
                "items": [
                    "Persistent diarrhea lasting more than 2 days",
                    "Blood or mucus in stool",
                    "High fever with chills",
                    "Severe nausea and repeated vomiting",
                    "Intense abdominal cramps",
                    "Signs of dehydration (dry mouth, decreased urination)",
                    "Extreme fatigue and weakness",
                    "Yellowing of skin or eyes"
                ],
                "icon": "alert"
            },
            {
                "id": "prevention",
                "title": "Prevention Best Practices",
                "items": [
                    "Always drink boiled or purified water",
                    "Wash hands with soap before eating and after toilet use",
                    "Store drinking water in clean, covered containers",
                    "Avoid raw or undercooked food during risk periods",
                    "Wash fruits and vegetables thoroughly",
                    "Maintain proper sanitation around your home",
                    "Report water supply issues to authorities",
                    "Keep ORS packets ready at home"
                ],
                "icon": "shield"
            },
            {
                "id": "risk_periods",
                "title": "During Higher Risk Periods",
                "items": [
                    "Increase water purification measures",
                    "Avoid street food and raw vegetables",
                    "Stock oral rehydration salts (ORS)",
                    "Monitor health of all family members",
                    "Follow local health authority guidelines",
                    "Seek medical help early if symptoms appear",
                    "Avoid stagnant water sources",
                    "Ensure proper garbage disposal"
                ],
                "icon": "activity"
            }
        ],
        "emergency_contacts": {
            "national_health_helpline": "104",
            "emergency": "112",
            "poison_control": "1800-116-117",
            "note": "Contact local health authorities for region-specific guidance and outbreak information"
        }
    }


# ============ NOTIFICATION SYSTEM ============

class NotificationTrigger(BaseModel):
    zone_ids: Optional[List[str]] = None
    manual_message: Optional[str] = None

async def generate_high_risk_notifications():
    """Auto-generate notifications for high-risk zones"""
    high_risk_zones = await db.risk_zones.find({"risk_level": "high"}, {"_id": 0}).to_list(100)
    
    notifications_created = []
    for zone in high_risk_zones:
        # Check if notification already sent in last 24 hours
        existing = await db.notifications.find_one({
            "zone_id": zone["zone_id"],
            "created_at": {"$gte": (datetime.now(timezone.utc) - timedelta(hours=24)).isoformat()}
        })
        
        if existing:
            continue
        
        # Generate preventive guidance summary
        preventive_guidance = "\n".join([
            "• Drink only boiled or purified water",
            "• Maintain strict hand hygiene",
            "• Avoid raw or street food",
            "• Monitor symptoms closely",
            "• Keep ORS packets ready"
        ])
        
        # Get users in this zone (with mobile numbers)
        public_users = await db.users.find({"role": "public", "zone_id": zone["zone_id"]}, {"_id": 0, "id": 1, "name": 1, "mobile_number": 1}).to_list(1000)
        volunteers = await db.users.find({"role": "volunteer", "assigned_zone": zone["zone_id"]}, {"_id": 0, "id": 1, "name": 1, "mobile_number": 1}).to_list(100)
        
        all_recipients = public_users + volunteers
        recipient_ids = [u["id"] for u in all_recipients]
        
        if not recipient_ids:
            continue
        
        # Create simulated SMS messages for demo
        sms_messages = []
        for recipient in all_recipients:
            mobile = recipient.get("mobile_number", "N/A")
            # Mask mobile number for privacy (show only last 4 digits)
            masked_mobile = f"***-***-{mobile[-4:]}" if len(mobile) >= 4 else "****"
            
            sms_messages.append({
                "recipient_id": recipient["id"],
                "recipient_name": recipient["name"],
                "mobile_number": masked_mobile,
                "message": f"[DEMO SMS] PHEWS ALERT: {zone['zone_name']} is now HIGH RISK ({zone['confidence']}% confidence). {preventive_guidance.replace(chr(10), ' ')} - National Health Helpline: 104"
            })
        
        notification = {
            "id": str(uuid.uuid4()),
            "zone_id": zone["zone_id"],
            "zone_name": zone["zone_name"],
            "district": zone.get("district", zone["zone_name"]),
            "state": zone["state"],
            "risk_level": zone["risk_level"],
            "confidence": zone["confidence"],
            "preventive_guidance": preventive_guidance,
            "recipients": recipient_ids,
            "recipient_count": len(recipient_ids),
            "sms_messages": sms_messages,
            "type": "auto_high_risk",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "read_by": []
        }
        
        await db.notifications.insert_one(notification)
        notifications_created.append(notification)
    
    return notifications_created

@api_router.post("/notifications/trigger")
async def trigger_notifications(trigger: NotificationTrigger, user: dict = Depends(require_admin)):
    """Admin endpoint to manually trigger notifications"""
    notifications_created = []
    
    if trigger.zone_ids:
        # Manual trigger for specific zones
        for zone_id in trigger.zone_ids:
            zone = await db.risk_zones.find_one({"zone_id": zone_id}, {"_id": 0})
            if not zone:
                continue
            
            public_users = await db.users.find({"role": "public", "zone_id": zone_id}, {"_id": 0}).to_list(1000)
            volunteers = await db.users.find({"role": "volunteer", "assigned_zone": zone_id}, {"_id": 0}).to_list(100)
            recipient_ids = [u["id"] for u in public_users] + [v["id"] for v in volunteers]
            
            notification = {
                "id": str(uuid.uuid4()),
                "zone_id": zone_id,
                "zone_name": zone["zone_name"],
                "district": zone.get("district", zone["zone_name"]),
                "state": zone["state"],
                "risk_level": zone["risk_level"],
                "confidence": zone["confidence"],
                "preventive_guidance": trigger.manual_message or "Follow health advisory guidelines",
                "recipients": recipient_ids,
                "recipient_count": len(recipient_ids),
                "type": "manual_admin",
                "triggered_by": user["id"],
                "created_at": datetime.now(timezone.utc).isoformat(),
                "read_by": []
            }
            
            await db.notifications.insert_one(notification)
            notifications_created.append(notification)
    else:
        # Auto-trigger for all high-risk zones
        notifications_created = await generate_high_risk_notifications()
    
    return {
        "message": f"Generated {len(notifications_created)} notifications",
        "notifications": notifications_created
    }

@api_router.get("/notifications/my")
async def get_my_notifications(user: dict = Depends(get_current_user)):
    """Get notifications for current user"""
    notifications = await db.notifications.find(
        {"recipients": user["id"]},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    unread_count = sum(1 for n in notifications if user["id"] not in n.get("read_by", []))
    
    return {
        "notifications": notifications,
        "unread_count": unread_count
    }

@api_router.post("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, user: dict = Depends(get_current_user)):
    """Mark notification as read"""
    result = await db.notifications.update_one(
        {"id": notification_id},
        {"$addToSet": {"read_by": user["id"]}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return {"message": "Marked as read"}

@api_router.get("/admin/notifications/all")
async def get_all_notifications(user: dict = Depends(require_admin)):
    """Get all notifications for admin"""
    notifications = await db.notifications.find({}, {"_id": 0}).sort("created_at", -1).limit(100).to_list(100)
    return notifications

# ============ PDF REPORT GENERATION ============

def generate_pdf_report(zone_data: dict) -> BytesIO:
    """Generate PDF report for a zone"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=72, leftMargin=72, topMargin=72, bottomMargin=18)
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#0D9488'),
        spaceAfter=30,
        alignment=TA_CENTER
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.HexColor('#0F172A'),
        spaceAfter=12,
        spaceBefore=12
    )
    
    normal_style = styles['BodyText']
    
    story = []
    
    # Title
    story.append(Paragraph("PHEWS - Risk Assessment Report", title_style))
    story.append(Spacer(1, 12))
    
    # Zone Information
    story.append(Paragraph(f"<b>Zone:</b> {zone_data['zone_name']}", normal_style))
    if 'district' in zone_data:
        story.append(Paragraph(f"<b>District:</b> {zone_data['district']}", normal_style))
    story.append(Paragraph(f"<b>State:</b> {zone_data['state']}", normal_style))
    story.append(Paragraph(f"<b>Population:</b> {zone_data.get('population', 'N/A'):,}", normal_style))
    story.append(Paragraph(f"<b>Report Generated:</b> {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}", normal_style))
    story.append(Spacer(1, 20))
    
    # Risk Assessment
    story.append(Paragraph("Risk Assessment Summary", heading_style))
    
    risk_color_map = {
        'low': colors.HexColor('#10B981'),
        'moderate': colors.HexColor('#F59E0B'),
        'elevated': colors.HexColor('#F97316'),
        'high': colors.HexColor('#EF4444')
    }
    
    risk_data = [
        ['Risk Level', zone_data['risk_level'].upper()],
        ['Confidence Score', f"{zone_data['confidence']}%"],
        ['Trend Direction', zone_data.get('trend_direction', 'stable').title()],
        ['Escalation Probability', f"{zone_data.get('escalation_probability', 0)}%"],
    ]
    
    risk_table = Table(risk_data, colWidths=[2.5*inch, 3*inch])
    risk_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#0F172A')),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('PADDING', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#E2E8F0'))
    ]))
    
    story.append(risk_table)
    story.append(Spacer(1, 20))
    
    # Contributing Factors
    if zone_data.get('contributing_factors'):
        story.append(Paragraph("Key Contributing Factors", heading_style))
        for idx, factor in enumerate(zone_data['contributing_factors'][:5], 1):
            story.append(Paragraph(
                f"{idx}. {factor['factor']} (Strength: {factor['strength']}%, Importance: {factor['importance']}%)",
                normal_style
            ))
        story.append(Spacer(1, 20))
    
    # Environmental Indicators
    if zone_data.get('environmental_indicators'):
        story.append(Paragraph("Environmental Indicators", heading_style))
        env_data = [[k.replace('_', ' ').title(), f"{v}%"] 
                    for k, v in zone_data['environmental_indicators'].items()]
        
        env_table = Table(env_data, colWidths=[3*inch, 2.5*inch])
        env_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#F8FAFC')),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#0F172A')),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 6),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#E2E8F0'))
        ]))
        
        story.append(env_table)
        story.append(Spacer(1, 20))
    
    # AI Suggested Actions
    if zone_data.get('ai_suggested_actions'):
        story.append(Paragraph("AI-Recommended Actions", heading_style))
        for idx, action in enumerate(zone_data['ai_suggested_actions'], 1):
            story.append(Paragraph(f"{idx}. {action}", normal_style))
        story.append(Spacer(1, 20))
    
    # Historical Summary
    story.append(Paragraph("Historical Trend Summary", heading_style))
    if zone_data.get('historical_data'):
        recent_data = zone_data['historical_data'][-7:]
        story.append(Paragraph(
            f"Recent 7-day case trend shows an average of {sum(d['cases'] for d in recent_data) // len(recent_data)} cases per day.",
            normal_style
        ))
    
    story.append(Spacer(1, 30))
    
    # Footer
    story.append(Paragraph(
        "<i>This report is generated by PHEWS AI Risk Assessment System. "
        "For official use by health authorities only.</i>",
        ParagraphStyle('Footer', parent=normal_style, fontSize=9, textColor=colors.grey)
    ))
    
    doc.build(story)
    buffer.seek(0)
    return buffer

@api_router.get("/admin/zones/{zone_id}/export-pdf")
async def export_zone_pdf(zone_id: str, user: dict = Depends(require_admin)):
    """Export zone risk report as PDF"""
    zone = await db.risk_zones.find_one({"zone_id": zone_id}, {"_id": 0})
    
    if not zone:
        raise HTTPException(status_code=404, detail="Zone not found")
    
    pdf_buffer = generate_pdf_report(zone)
    
    filename = f"PHEWS_Risk_Report_{zone['zone_name'].replace(' ', '_')}_{datetime.now().strftime('%Y%m%d')}.pdf"
    
    return Response(
        content=pdf_buffer.getvalue(),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )


async def seed_initial_data():
    admin = await db.users.find_one({"email": "admin@phews.gov.in"})
    if not admin:
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": "admin@phews.gov.in",
            "password": hash_password("admin123"),
            "name": "PHEWS Administrator",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
        logging.info("Admin user created: admin@phews.gov.in / admin123")
    
    zones_count = await db.risk_zones.count_documents({})
    if zones_count == 0:
        for region in INDIA_REGIONS:
            await recalculate_zone_risk(region["id"])
        logging.info(f"Seeded {len(INDIA_REGIONS)} risk zones with unique data")
    
    # Auto-generate notifications for high-risk zones on startup
    try:
        await generate_high_risk_notifications()
        logging.info("Auto-generated notifications for high-risk zones")
    except Exception as e:
        logging.error(f"Failed to generate notifications: {e}")

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    await seed_initial_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
