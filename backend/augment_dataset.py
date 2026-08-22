import os
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
import joblib

print("🧠 PHASE 1: Synthetic Data Augmentation & Model Training Started...")

# ==============================================================================
# 1. SYNTHETIC DATASET GENERATION (As per Blueprint Phase 1 Vectors)
# ==============================================================================
# Columns: text, url, label (1 = Phishing/Malicious, 0 = Safe)

dataset = [
    # 🔴 VECTOR 1: Raw IP Addresses in URLs
    ("Immediate action required: Your account has been compromised. Verify your identity.", "http://192.168.1.45/login", 1),
    ("Notice: Server payment failed. Update your billing details now.", "http://103.45.22.1/update", 1),
    ("Security Alert: Unrecognized login attempt from Russia. Secure your account.", "http://[2001:db8::1]/secure", 1),

    # 🔴 VECTOR 2: Subdomain & Brand Spoofing / Impersonation (High-Risk TLDs)
    ("Dear customer, your HDFC KYC is pending. Click here to approve.", "http://hdfc-kyc-approval.online", 1),
    ("Amazon: Your recent order #8992 is on hold due to payment error.", "http://amazon-login-fix.top", 1),
    ("Netflix billing update required. Your subscription will end in 2 hours.", "http://netflix-billing.site", 1),
    ("Action Required: Your PayPal account is temporarily restricted.", "http://paypal.account-verify.info", 1),

    # 🔴 VECTOR 3: Typosquatting and Leetspeak Character Substitutions
    ("Google Workspace alert: Your password expires today. Reset it here.", "http://g00gle-security.com", 1),
    ("You received $500 from a friend! Claim it before it expires.", "http://paypa1-claim.com", 1),
    ("Microsoft account locked. Please verify your Microsoft credentials.", "http://m1crosoft-auth.com", 1),
    ("Arnazon Prime membership suspended. Update your card details.", "http://arnazon-prime.com", 1),

    # 🔴 VECTOR 4: High-Risk TLD Abuses combined with Urgency
    ("URGENT: Income tax refund of Rs 25,000 approved. Click to claim immediately.", "http://tax-refund.xyz", 1),
    ("Free Crypto Airdrop! Connect your wallet to claim 500 USDT instantly.", "http://binance-promo.club", 1),
    ("System Warning: Your device is infected with 3 viruses. Clean now.", "http://antivirus-scan.monster", 1),

    # 🟢 VECTOR 5: Legitimate Control Samples (Safe & Verified)
    ("AWS Billing Alert: Your monthly usage has exceeded limits. Please review your dashboard.", "https://console.aws.amazon.com/billing", 0),
    ("GitHub: A new public key was added to your account. If you did not do this, secure your account.", "https://github.com/settings/security", 0),
    ("Your PayPal receipt: You sent $15.00 to Spotify Premium. View transaction details.", "https://www.paypal.com/signin", 0),
    ("Hi team, please find attached the Q3 financial report for your review.", "https://docs.google.com/document/d/xyz", 0),
    ("Vercel Deployment successful! Your production build for ShieldMail is now live.", "https://vercel.com/logs", 0),
    ("Reminder: Mandatory security compliance training is due by this Friday.", "https://internal-portal.company.com", 0),
    ("Hey, are we still meeting for lunch at 2 PM today?", "", 0)
]

# ==============================================================================
# 2. DATA PROCESSING & CSV CREATION
# ==============================================================================
# Create DataFrame
df = pd.DataFrame(dataset, columns=['text', 'url', 'label'])

# Save to CSV (Creating the 'tricky_dataset.csv' as requested)
csv_filename = "tricky_dataset.csv"
df.to_csv(csv_filename, index=False)
print(f"📊 Dataset successfully generated and saved to '{csv_filename}'. Total records: {len(df)}")

# Combine text and url for training (since ML model needs to learn from both contexts)
# We fill empty URLs with empty strings to avoid NaN errors
df['combined_features'] = df['text'] + " " + df['url'].fillna('')

# ==============================================================================
# 3. ML MODEL TRAINING (TF-IDF + Random Forest)
# ==============================================================================
print("⚙️ Vectorizing features and training Local NLP Classifier...")

# TF-IDF Vectorizer
vectorizer = TfidfVectorizer(stop_words='english', max_features=1500)
X = vectorizer.fit_transform(df['combined_features'])
y = df['label']

# Train Random Forest Classifier
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X, y)

# ==============================================================================
# 4. SAVE MODELS
# ==============================================================================
os.makedirs("models", exist_ok=True)

joblib.dump(vectorizer, "models/vectorizer.pkl")
joblib.dump(model, "models/model.pkl")

print("✅ PHASE 1 COMPLETE: Local AI Engine is now armed with Zero-Trust threat patterns.")
print("📁 Files saved: 'tricky_dataset.csv', 'models/vectorizer.pkl', 'models/model.pkl'")