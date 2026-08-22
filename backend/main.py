import os
import tempfile
import io
import re
import json
import joblib
import whisper
import pytesseract
import ipaddress 
from PIL import Image
from fastapi import FastAPI, File, UploadFile, Form, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from urllib.parse import urlparse
import difflib

# Authentication & Database Imports
from auth import auth_router, get_current_user
from database import User, Scan, ScanPayload, ScanResult, get_db, Base, engine

Base.metadata.create_all(bind=engine)

# Tesseract Windows Path
path_1 = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path_2 = r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe'
if os.path.exists(path_1):
    pytesseract.pytesseract.tesseract_cmd = path_1
elif os.path.exists(path_2):
    pytesseract.pytesseract.tesseract_cmd = path_2

app = FastAPI(title="ShieldMail Pro API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

app.include_router(auth_router)

# Load Models
try:
    print("⏳ Loading Models...")
    vectorizer = joblib.load("models/vectorizer.pkl")
    model = joblib.load("models/model.pkl")
    audio_model = whisper.load_model("base.en")
    print("✅ All Models Loaded Successfully!")
except Exception as e:
    print("❌ Model Load Error:", e)

def scale_risk(prob: float) -> int:
    if prob < 0.20: return int((prob / 0.20) * 10)
    elif prob < 0.60: return int(20 + ((prob - 0.20) / 0.40) * 30)
    else: return int(50 + ((prob - 0.60) / 0.40) * 50)


# =========================================================
# 🛡️ THE SAFETY NET (WHITELIST INTERCEPTOR)
# =========================================================
TRUSTED_DOMAINS = [
    'github.com', 'vercel.com', 'mongodb.com',
    'aws.amazon.com', 'paypal.com', 'bankofamerica.com', 'stanford.edu'
]

def get_root_domain(url_string):
    try:
        parsed_url = urlparse(url_string)
        domain = parsed_url.netloc
        parts = domain.split('.')
        if len(parts) >= 2:
            return ".".join(parts[-2:])
        return domain
    except:
        return None

def check_whitelist_interceptor(text: str):
    if not text:
        return {"is_trusted": False}
    url_pattern = re.compile(r'(https?://[^\s]+|www\.[^\s]+)')
    found_urls = url_pattern.findall(text)
    
    for url in found_urls:
        if url.startswith('www.'): url = 'http://' + url
        root_domain = get_root_domain(url)
        if root_domain and root_domain in TRUSTED_DOMAINS:
            return {"is_trusted": True, "domain": root_domain}
            
    return {"is_trusted": False}

# =========================================================
# 🚀 DEEP MULTI-LAYERED ANALYSIS ENGINES
# =========================================================
def analyze_url_and_domain(extracted_urls):
    url_score = 0
    domain_score = 0
    reasons = []
    target_brands = ["paypal.com", "github.com", "netflix.com", "amazon.com", "hdfcbank.com", "sbi.co.in", "instagram.com"]
    high_risk_tlds = ('.top', '.xyz', '.info', '.site', '.club', '.online', '.work', '.vip', '.cc', '.tk', '.ml', '.in', '.download', '.monster')
    shorteners = ['bit.ly', 'tinyurl.com', 't.co', 'rebrand.ly', 'is.gd']
    
    for url in extracted_urls:
        parsed = urlparse(url)
        domain = parsed.netloc
        if not domain: continue
        
        # 1. URL Risk Analysis
        try:
            host = domain.split(':')[0] if ':' in domain else domain
            ipaddress.ip_address(host)
            url_score += 90
            reasons.append("🚨 URL RISK: Raw IP Address used in URL. High evasion probability.")
        except ValueError:
            pass

        if url.startswith("http://"):
            url_score += 40
            reasons.append("🔓 URL RISK: Insecure HTTP protocol detected.")
            
        if any(s in domain for s in shorteners):
            url_score += 70
            reasons.append("🔗 URL RISK: URL shortener used. Often hides malicious destinations.")

        # 2. Domain Reputation Analysis
        if domain.endswith(high_risk_tlds):
            domain_score += 85
            reasons.append(f"⚠️ DOMAIN RISK: Commonly abused TLD detected '{domain}'.")

        root_dom = get_root_domain(url)
        if root_dom:
            for target in target_brands:
                if target.split('.')[0] in domain.lower() and root_dom != target:
                    domain_score += 95
                    reasons.append(f"🚨 DOMAIN RISK: Subdomain brand impersonation of '{target}'.")
                else:
                    similarity = difflib.SequenceMatcher(None, root_dom, target).ratio()
                    if 0.75 < similarity < 1.0: 
                        domain_score += 85
                        reasons.append(f"🚨 DOMAIN RISK: Typosquatting detected targeting '{target}'.")
            
    return min(100, url_score), min(100, domain_score), reasons

# 🔥 UPDATED FUNCTION: Threat Density & Counting Logic Added
def analyze_pattern_and_intent(text):
    pattern_score = 0
    reasons = []
    text_lower = text.lower()
    intent = "UNKNOWN"
    
    # 🛡️ HELPER: Counting function
    def count_matches(word_list, text_data):
        pattern = r'\b(?:' + '|'.join(map(re.escape, word_list)) + r')\b'
        matches = re.findall(pattern, text_data)
        return len(matches)

    # 1. Authority & Action
    auth_words = ["bank", "support", "admin", "tax", "rbi", "police", "ceo", "instagram", "telecom", "sim", "kyc", "customer care", "airtel", "jio", "vi", "bsnl"]
    action_words = ["verify", "update", "click", "reset", "share", "pay", "claim", "call", "contact", "dial", "download"]
    
    auth_count = count_matches(auth_words, text_lower)
    action_count = count_matches(action_words, text_lower)
    
    is_scam = False
    is_promo = False
    
    # 2. Fear & Urgency
    fear_words = ["suspended", "delete", "legal notice", "blocked", "unrecognized", "unusual transaction", "penalty", "deactivated", "expire", "terminate", "disconnected", "fir"]
    fear_count = count_matches(fear_words, text_lower)
    if fear_count > 0:
        added_score = fear_count * 35
        pattern_score += added_score
        reasons.append(f"🚨 PATTERN: Fear/Urgency manipulation detected ({fear_count} triggers, +{added_score} pts).")
        is_scam = True

    # 3. Vishing Scams
    phone_numbers = re.findall(r'\b\d{10}\b', text)
    if phone_numbers and (auth_count > 0 or action_count > 0 or "urgent" in text_lower or is_scam):
        added_score = 30 + (auth_count * 10) + (action_count * 10)
        pattern_score += added_score
        reasons.append(f"📞 VISHING THREAT: Number ({phone_numbers[0]}) linked with {auth_count} authority & {action_count} action keywords (+{added_score} pts).")
        is_scam = True
    
    # 4. Reward Scams
    reward_words = ["won", "lottery", "free gift", "refund", "cashback"]
    reward_count = count_matches(reward_words, text_lower)
    if reward_count > 0:
        added_score = reward_count * 30
        pattern_score += added_score
        reasons.append(f"🎁 PATTERN: Reward manipulation detected ({reward_count} triggers, +{added_score} pts).")
        is_scam = True

    # 5. Data Harvesting
    data_words = ["password", "otp", "pin", "cvv", "seed phrase", "aadhaar", "pan card"]
    data_count = count_matches(data_words, text_lower)
    if data_count > 0:
        added_score = data_count * 45
        pattern_score += added_score
        reasons.append(f"💳 PATTERN: Credential harvesting requested ({data_count} triggers, +{added_score} pts).")
        is_scam = True
        
    if auth_count > 0 and action_count > 0 and ("urgent" in text_lower or "immediately" in text_lower):
        pattern_score += 25
        reasons.append("⚠️ PATTERN: Authority impersonation coupled with high pressure action (+25 pts).")
        is_scam = True
        
    promo_words = ["discount", "sale", "offer", "buy now", "50% off"]
    if count_matches(promo_words, text_lower) > 0 and not is_scam:
        is_promo = True

    # Intent Classification
    if is_scam:
        intent = "SCAM"
    elif is_promo:
        intent = "PROMOTION"
    elif pattern_score == 0:
        intent = "LEGIT"
        
    return min(100, pattern_score), intent, reasons


@app.post("/api/analyze-multimodal")
async def analyze_multimodal(
    text: str = Form(""),
    image: UploadFile = File(None),
    audio: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)  
):
    ocr_text = ""
    audio_text = ""
    
    if image and image.filename:
        try:
            img_bytes = await image.read()
            img = Image.open(io.BytesIO(img_bytes)).convert('RGB')
            ocr_text = pytesseract.image_to_string(img).strip()
        except Exception as e:
            print("OCR Error:", e)

    if audio and audio.filename:
        try:
            with tempfile.NamedTemporaryFile(delete=False, suffix=".mp3") as tmp:
                tmp.write(await audio.read())
                tmp_path = tmp.name
            audio_text = audio_model.transcribe(tmp_path)["text"].strip()
            os.remove(tmp_path)
        except Exception as e:
            print("Audio Error:", e)

    combined_text = f"{text} {ocr_text} {audio_text}".strip()
    
    if not combined_text:
        return {"error": "No input provided."}

    safety_check = check_whitelist_interceptor(combined_text)

    # 🚀 INITIALIZING THE 4 CORE FACTORS
    text_score = 0
    url_score = 0
    pattern_score = 0
    domain_score = 0
    all_reasons = []
    intent_label = "LEGIT"

    if safety_check["is_trusted"]:
        domain = safety_check["domain"]
        final_risk_score = 0
        risk_level = "LOW"
        all_reasons.append(f"✅ Secure: Verified trusted domain '{domain}' found.")
    
    else:
        clean_text = re.sub(r'[^a-z0-9\s$.,!-]', '', combined_text.lower())
        word_count = len(clean_text.split())

        # Step 1 & 2: Text Score (Local ML Semantic Check)
        if word_count > 3:
            X_input = vectorizer.transform([clean_text])
            if X_input.nnz > 0:
                prob = float(model.predict_proba(X_input)[0][1])
                text_score = scale_risk(prob)
                if text_score > 30:
                    all_reasons.append("🤖 AI TONE: Semantic tone detected as suspicious or manipulative.")

        # Step 3 & 5: URL Score and Domain Score
        extracted_urls = re.findall(r'(https?://[^\s]+|www\.[^\s]+)', combined_text)
        has_url = len(extracted_urls) > 0 # Check if URL exists
        url_score, domain_score, url_reasons = analyze_url_and_domain(extracted_urls)
        all_reasons.extend(url_reasons)

        # Step 4: Pattern Detection & Intent Score
        pattern_score, calculated_intent, intent_reasons = analyze_pattern_and_intent(combined_text)
        all_reasons.extend(intent_reasons)

        # 🚀 STEP 6: THE DYNAMIC SCORING ENGINE (FIXED)
        if has_url:
            # Agar URL hai, toh 4 factors use honge
            weighted_score = (0.25 * text_score) + (0.25 * url_score) + (0.25 * pattern_score) + (0.25 * domain_score)
        else:
            # Agar URL NAHI hai, toh formula URL ke 0 score se drag down nahi hoga
            weighted_score = (0.50 * text_score) + (0.50 * pattern_score)

        final_risk_score = int(weighted_score)

        # Classification Mapping
        if final_risk_score >= 65:
            risk_level = "HIGH"
            intent_label = "SCAM" if calculated_intent != "PROMOTION" else "PROMOTION"
        elif final_risk_score >= 35:
            risk_level = "MEDIUM"
            intent_label = calculated_intent if calculated_intent != "LEGIT" else "UNKNOWN"
        else:
            risk_level = "LOW"
            intent_label = "LEGIT" if calculated_intent == "LEGIT" else calculated_intent
            if not all_reasons:
                all_reasons.append("✅ Secure: No malicious intent, patterns, or suspicious vectors found.")

    # 🚀 STEP 7: CONFIDENCE SCORE
    confidence = int(min(99, 70 + (abs(final_risk_score - 50) / 50) * 30))
    
    # 🔗 BACKWARD COMPATIBILITY
    old_priority = "CRITICAL" if risk_level == "HIGH" else "WARNING" if risk_level == "MEDIUM" else "SAFE"
    old_ai_analysis = {
        "explanations": all_reasons,
        "breakdown": {
            "ml_score": text_score,
            "rule_score": pattern_score,
            "url_score": max(url_score, domain_score) # Combine for old graph
        }
    }
    
    # ==========================================================
    # DATA FLYWHEEL: Save to Database
    # ==========================================================
    new_scan = Scan(source_platform="Web UI", user_id=current_user.id)
    db.add(new_scan)
    db.flush()  
    
    raw_urls_for_db = re.findall(r'(https?://[^\s]+|www\.[^\s]+)', combined_text) if not safety_check["is_trusted"] else []
    
    new_payload = ScanPayload(
        scan_id=new_scan.id,
        inputs={
            "raw_text": text,
            "ocr_text": ocr_text,
            "audio_transcript": audio_text,
            "extracted_urls": raw_urls_for_db
        }
    )
    db.add(new_payload)

    new_result = ScanResult(
        scan_id=new_scan.id,
        priority_flag=old_priority,
        final_risk_score=final_risk_score,
        ai_analysis=old_ai_analysis
    )
    db.add(new_result)
    db.commit()

    # 🚀 STEP 8: THE NEW HYBRID JSON RESPONSE
    return {
        # --- Old Variables (For React UI) ---
        "scan_id": new_scan.id,
        "result_id": new_result.id,
        "final_score": final_risk_score,
        "priority": old_priority,
        "ai_analysis": old_ai_analysis,
        "inputs": new_payload.inputs,

        # --- New Multi-Layered Intelligence Structure ---
        "risk_level": risk_level,
        "risk_score": final_risk_score,
        "confidence": confidence,
        "intent": intent_label,
        "factors": {
            "text_score": text_score,
            "url_score": url_score,
            "pattern_score": pattern_score,
            "domain_score": domain_score
        },
        "reasons": all_reasons
    }

# =========================================================
# 🔒 PROTECTED HISTORY & SCAN DETAILS ENDPOINTS
# =========================================================

@app.get("/api/history")
def get_history(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    scans = db.query(Scan).filter(Scan.user_id == current_user.id).order_by(Scan.created_at.desc()).limit(20).all()
    history = []
    for s in scans:
        res = s.results[0] if s.results else None
        payload = s.payload.inputs if s.payload else {}
        
        raw_txt = payload.get("raw_text", "")
        ocr_txt = payload.get("ocr_text", "")
        audio_txt = payload.get("audio_transcript", "")
        
        snippet = raw_txt if raw_txt else (ocr_txt if ocr_txt else audio_txt)
        snippet = (snippet[:60] + '...') if len(snippet) > 60 else snippet
        if not snippet: 
            snippet = "Audio ya Unknown file"

        if res:
            history.append({
                "scan_id": s.id,
                "date": s.created_at,
                "source": s.source_platform,
                "score": res.final_risk_score,
                "priority": res.priority_flag,
                "snippet": snippet
            })
    return history

@app.get("/api/scan/{scan_id}")
def get_scan_full(
    scan_id: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    s = db.query(Scan).filter(Scan.id == scan_id, Scan.user_id == current_user.id).first()
    if not s or not s.results: 
        return {"error": "Report nahi mili ya access denied hai"}
    res = s.results[0]
    return {
        "scan_id": s.id,
        "result_id": res.id,
        "final_score": res.final_risk_score,
        "priority": res.priority_flag,
        "ai_analysis": res.ai_analysis,
        "inputs": s.payload.inputs if s.payload else {}
    }

# =========================================================
# 📊 PHASE 1: REAL-TIME DASHBOARD STATS API
# =========================================================
@app.get("/api/dashboard-stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_scans = db.query(Scan).filter(Scan.user_id == current_user.id).count()
    
    threats_blocked = db.query(ScanResult).join(Scan).filter(
        Scan.user_id == current_user.id, 
        ScanResult.final_risk_score >= 50
    ).count()
    
    if total_scans > 0:
        threat_level_pct = int((threats_blocked / total_scans) * 100)
    else:
        threat_level_pct = 0  
        
    recent_scans = db.query(Scan).filter(Scan.user_id == current_user.id).order_by(Scan.created_at.desc()).limit(5).all()
    
    real_logs = []
    for s in recent_scans:
        res = s.results[0] if s.results else None
        if res:
            status = "WARN" if res.final_risk_score >= 50 else "SYS"
            
            if status == "WARN":
                log_text = f"Threat blocked. Risk Score: {res.final_risk_score}."
            else:
                log_text = f"Payload analyzed. System secure."
                
            real_logs.append({
                "time": s.created_at.isoformat() + "Z", 
                "status": status,
                "text": log_text
            })
            
    real_logs.append({
        "time": "SYS", "status": "SYS", "text": "Organic Command Center connected."
    })

    return {
        "active_vectors": total_scans,
        "quarantined": threats_blocked,
        "threat_level": threat_level_pct,
        "logs": real_logs[::-1]
    }