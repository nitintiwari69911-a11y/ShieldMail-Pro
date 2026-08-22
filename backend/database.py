import uuid
import datetime
from sqlalchemy import create_engine, Column, String, Integer, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship

# Using SQLite for local dev, perfectly structured to switch to PostgreSQL later
SQLALCHEMY_DATABASE_URL = "sqlite:///./shieldmail_production.db"

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def generate_uuid():
    return str(uuid.uuid4())

# ==========================================
# 1. THE HUB: Core Scan Event Metadata
# ==========================================
# =========== UPDATED CODE: USER TABLE ===========
class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    
    # 🔒 NAYA: Security & Verification Fields
    is_verified = Column(Boolean, default=False)
    verification_token = Column(String, nullable=True)
    reset_password_token = Column(String, nullable=True)
    reset_token_expires = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    scans = relationship("Scan", back_populates="owner")

# =========== PURANI CLASS MEIN UPDATE ===========
class Scan(Base):
    __tablename__ = "scans"

    id = Column(String, primary_key=True, default=generate_uuid)
    
    # NAYA: Link to User
    user_id = Column(String, ForeignKey("users.id"))
    owner = relationship("User", back_populates="scans")
    
    # (Baaki ke columns wahi rahenge jo pehle the)
    source_platform = Column(String, default="Unknown")
    sender_type = Column(String, default="Unknown")
    region_code = Column(String, default="IN")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    deleted_at = Column(DateTime, nullable=True)

    payload = relationship("ScanPayload", back_populates="scan", uselist=False)
    results = relationship("ScanResult", back_populates="scan")
    actions = relationship("UserAction", back_populates="scan")


# ==========================================
# 2. THE INPUT: Heavy Multimodal Payload
# ==========================================
class ScanPayload(Base):
    __tablename__ = "scan_payloads"

    scan_id = Column(String, ForeignKey("scans.id"), primary_key=True)
    
    # JSONB format for raw inputs (Text, S3 Image URLs, Audio Transcripts)
    inputs = Column(JSON, nullable=False)

    scan = relationship("Scan", back_populates="payload")

# ==========================================
# 3. THE AI OUTPUT: 1-to-Many Architecture
# ==========================================
class ScanResult(Base):
    __tablename__ = "scan_results"

    id = Column(String, primary_key=True, default=generate_uuid)
    scan_id = Column(String, ForeignKey("scans.id"))
    
    model_version = Column(String, default="v2.0-multimodal")
    
    # Fast Filtering
    priority_flag = Column(String)  # CRITICAL, WARNING, SAFE
    final_risk_score = Column(Integer)
    
    # Extended AI Intelligence (JSONB)
    ai_analysis = Column(JSON)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    scan = relationship("Scan", back_populates="results")
    feedbacks = relationship("UserFeedback", back_populates="result")

# ==========================================
# 4. IMPLICIT LEARNING: User Action Tracking
# ==========================================
class UserAction(Base):
    __tablename__ = "user_actions"

    id = Column(String, primary_key=True, default=generate_uuid)
    scan_id = Column(String, ForeignKey("scans.id"))
    
    action_type = Column(String)  # e.g., 'CLICKED_BLOCK', 'SHARED_REPORT', 'IGNORED'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    scan = relationship("Scan", back_populates="actions")

# ==========================================
# 5. EXPLICIT LEARNING: RLHF Feedback Loop
# ==========================================
class UserFeedback(Base):
    __tablename__ = "user_feedbacks"

    id = Column(String, primary_key=True, default=generate_uuid)
    scan_result_id = Column(String, ForeignKey("scan_results.id"))
    
    is_ai_accurate = Column(Boolean)
    user_label = Column(String)   # SAFE, SPAM, SCAM
    feedback_text = Column(String, nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    result = relationship("ScanResult", back_populates="feedbacks")

# ==========================================
# Create all tables in the database
# ==========================================
Base.metadata.create_all(bind=engine)

# Dependency for FastAPI
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()