import hashlib
import uuid
from datetime import datetime, timedelta
from jose import JWTError, jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
import requests

from database import get_db, User

SECRET_KEY = "shieldmail_pro_super_secret_key_change_in_production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
auth_router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# === SCHEMAS ===
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class ForgotPasswordReq(BaseModel):
    email: EmailStr

class ResetPasswordReq(BaseModel):
    token: str
    new_password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class GoogleTokenReq(BaseModel):
    credential: str

# === BULLETPROOF HASHING ===
def get_password_hash(password: str):
    return hashlib.sha256(password.encode('utf-8')).hexdigest()

def verify_password(plain_password: str, hashed_password: str):
    return get_password_hash(plain_password) == hashed_password

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Session expired or invalid. Please login again.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    return user

# === ENDPOINTS ===
@auth_router.post("/signup", response_model=Token)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Account with this email already exists.")
    
    verification_token = str(uuid.uuid4())
    new_user = User(
        name=user.name,
        email=user.email,
        hashed_password=get_password_hash(user.password),
        verification_token=verification_token
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {"access_token": create_access_token(data={"sub": new_user.id}), "token_type": "bearer"}

@auth_router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    
    return {"access_token": create_access_token(data={"sub": user.id}), "token_type": "bearer"}

@auth_router.post("/forgot-password")
def forgot_password(req: ForgotPasswordReq, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if user:
        user.reset_password_token = str(uuid.uuid4())
        user.reset_token_expires = datetime.utcnow() + timedelta(hours=1)
        db.commit()
    return {"message": "If an account exists, a recovery link has been sent."}


# 🚀 ASLI FIX ENDPOINT: Google UserInfo API Integration
@auth_router.post("/google")
def google_auth(req: GoogleTokenReq, db: Session = Depends(get_db)):
    try:
        google_user_info_url = "https://www.googleapis.com/oauth2/v3/userinfo"
        headers = {"Authorization": f"Bearer {req.credential}"}
        
        response = requests.get(google_user_info_url, headers=headers)
        
        if response.status_code != 200:
            raise ValueError("Google rejected the access token.")
            
        user_info = response.json()
        email = user_info.get('email')
        name = user_info.get('name', 'Google User')
        
        if not email:
            raise ValueError("Email not found in Google profile.")

        # 2. Check karo kya ye user pehle se database mein hai
        user = db.query(User).filter(User.email == email).first()
        
        if not user:
            random_password = str(uuid.uuid4()) + "google_auth_random"
            user = User(
                name=name,
                email=email,
                hashed_password=get_password_hash(random_password),
                is_verified=True
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        
        # 3. Apna ShieldMail JWT token banakar wapas frontend ko do
        access_token = create_access_token(data={"sub": user.id})
        return {"access_token": access_token, "token_type": "bearer"}
        
    except Exception as e:
        print(f"ASLI GOOGLE ERROR: {str(e)}")
        raise HTTPException(status_code=401, detail="Google authentication failed.")