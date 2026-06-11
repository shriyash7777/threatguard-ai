"""
ThreatGuard AI — Flask Backend
Hosted on Vercel as Serverless Function
Stack: Python + Flask + OpenCV + Firebase Firestore
Developed by: Amisha Negi | HACKADEMIC 2026
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from PIL import Image
import io
import os
import json
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime

# ── Flask App ─────────────────────────────────
app = Flask(__name__)
CORS(app)

# ── Firebase Init ─────────────────────────────
def init_firebase():
    import os
from flask import send_from_directory

@app.route("/")
def serve_index():
    root = os.path.dirname(
        os.path.dirname(os.path.abspath(__file__))
    )
    return send_from_directory(root, "index.html")
    if not firebase_admin._apps:
        try:
            key_json = os.environ.get("FIREBASE_KEY_JSON")
            if key_json:
                cred = credentials.Certificate(
                    json.loads(key_json)
                )
            else:
                cred = credentials.Certificate(
                    "firebase-key.json"
                )
            firebase_admin.initialize_app(cred)
        except Exception as e:
            print(f"Firebase init error: {e}")

init_firebase()


def get_db():
    try:
        return firestore.client()
    except Exception:
        return None


# ── ROUTES ────────────────────────────────────

@app.route("/api/", methods=["GET"])
def home():
    return jsonify({
        "message": "ThreatGuard AI is running ✅",
        "stack":   "Flask + OpenCV + Firebase",
        "developer": "Amisha Negi | HACKADEMIC 2026"
    })


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat()
    })


# ── Image Analysis ────────────────────────────
@app.route("/api/analyze/image", methods=["POST"])
def analyze_image():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400

    # Check file type
    allowed = {"png", "jpg", "jpeg", "webp", "bmp"}
    ext = file.filename.rsplit(".", 1)[-1].lower() \
        if "." in file.filename else ""
    if ext not in allowed:
        return jsonify({"error": "Invalid file type"}), 400

    # Read image bytes
    image_bytes = file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        return jsonify(
            {"error": "File too large. Max 10MB"}
        ), 400

    # Run OpenCV detection
    result = analyze_with_opencv(image_bytes, file.filename)

    # Save to Firebase
    db = get_db()
    if db:
        try:
            db.collection("image_scans").add({
                "filename":   file.filename,
                "verdict":    result["verdict"],
                "confidence": result["confidence_score"],
                "risk_level": result["risk_level"],
                "timestamp":  firestore.SERVER_TIMESTAMP
            })
        except Exception as e:
            print(f"Firebase save error: {e}")

    return jsonify(result)


# ── Threat Analysis ───────────────────────────
@app.route("/api/analyze/threat", methods=["POST"])
def analyze_threat():
    data = request.get_json() or {}
    threat_type = data.get("threat_type", "")
    result = get_threat_data(threat_type)

    if not result:
        return jsonify(
            {"error": f"Unknown threat: {threat_type}"}
        ), 404

    # Save to Firebase
    db = get_db()
    if db:
        try:
            db.collection("threat_logs").add({
                "threat_type": threat_type,
                "risk_level":  result["risk_level"],
                "timestamp":   firestore.SERVER_TIMESTAMP
            })
        except Exception as e:
            print(f"Firebase save error: {e}")

    return jsonify(result)


# ── Stats ─────────────────────────────────────
@app.route("/api/stats", methods=["GET"])
def get_stats():
    db = get_db()
    if not db:
        return jsonify({
            "total_analyzed": 0,
            "deepfake_detected": 0,
            "real_images": 0,
            "threats_logged": 0
        })
    try:
        scans   = list(db.collection("image_scans").stream())
        threats = list(db.collection("threat_logs").stream())
        total    = len(scans)
        deepfake = sum(
            1 for s in scans
            if s.to_dict().get("verdict")
            in ["DEEPFAKE", "SUSPICIOUS"]
        )
        return jsonify({
            "total_analyzed":    total,
            "deepfake_detected": deepfake,
            "real_images":       total - deepfake,
            "threats_logged":    len(threats)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── History ───────────────────────────────────
@app.route("/api/history", methods=["GET"])
def get_history():
    db = get_db()
    if not db:
        return jsonify({"history": []})
    try:
        docs = (
            db.collection("image_scans")
            .order_by(
                "timestamp",
                direction=firestore.Query.DESCENDING
            )
            .limit(15)
            .stream()
        )
        result = []
        for d in docs:
            item = d.to_dict()
            item["id"] = d.id
            item["timestamp"] = str(
                item.get("timestamp", "")
            )
            result.append(item)
        return jsonify({"history": result})
    except Exception as e:
        return jsonify({"history": [], "error": str(e)})


# ═══════════════════════════════════════════════
# OPENCV DETECTION ENGINE
# ═══════════════════════════════════════════════

def analyze_with_opencv(image_bytes: bytes,
                        filename: str) -> dict:
    try:
        # Load image using PIL then convert to OpenCV
        pil_img = Image.open(
            io.BytesIO(image_bytes)
        ).convert("RGB")
        img_array = np.array(pil_img)

        # Convert to OpenCV BGR format
        img_cv = cv2.cvtColor(
            img_array, cv2.COLOR_RGB2BGR
        )

        # Extract features using OpenCV
        features = extract_opencv_features(
            img_cv, filename
        )

        # Score and detect
        score, reasons = score_features(
            features, filename
        )

        verdict = get_verdict(score)

        return {
            "filename":          filename,
            "verdict":           verdict["verdict"],
            "verdict_label":     verdict["label"],
            "risk_level":        verdict["risk"],
            "confidence_score":  score,
            "authenticity_pct":  100 - score,
            "detection_reasons": reasons,
            "analysis_engine":   "OpenCV 4.9",
            "features": {
                "width":           str(features["width"]),
                "height":          str(features["height"]),
                "aspect_ratio":    str(
                    round(features["aspect_ratio"], 2)
                ),
                "pixel_variance":  str(
                    round(features["variance"], 1)
                ),
                "noise_level":     str(
                    round(features["noise"], 1)
                ),
                "edge_density":    str(
                    round(features["edges"], 1)
                ),
                "color_balance":   str(
                    round(features["color_balance"], 1)
                ),
                "saturation_mean": str(
                    round(features["saturation"], 1)
                ),
            },
            "technical_explanation": get_explanation(
                verdict["verdict"], reasons
            )
        }

    except Exception as e:
        return {
            "filename":          filename,
            "verdict":           "ERROR",
            "verdict_label":     "Analysis Failed",
            "risk_level":        "UNKNOWN",
            "confidence_score":  0,
            "authenticity_pct":  0,
            "detection_reasons": [f"Error: {str(e)}"],
            "analysis_engine":   "OpenCV",
            "features":          {},
            "technical_explanation":
                "Image could not be processed."
        }


def extract_opencv_features(img: np.ndarray,
                            filename: str) -> dict:
    """Extract image features using OpenCV"""
    h, w = img.shape[:2]

    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # 1. Pixel variance (smoothness detection)
    variance = float(np.var(gray))

    # 2. Laplacian variance (noise/sharpness)
    laplacian = cv2.Laplacian(gray, cv2.CV_64F)
    noise = float(np.var(laplacian))

    # 3. Canny edge density
    edges_img = cv2.Canny(gray, 100, 200)
    edge_density = float(
        np.sum(edges_img > 0)
    ) / (h * w) * 100

    # 4. Color channel balance (RGB analysis)
    b, g, r = cv2.split(img)
    color_balance = float(
        np.mean(np.abs(
            r.astype(float) - g.astype(float)
        )) +
        np.mean(np.abs(
            g.astype(float) - b.astype(float)
        ))
    )

    # 5. HSV saturation
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    saturation = float(np.mean(hsv[:, :, 1]))

    # 6. Aspect ratio
    aspect_ratio = w / h if h > 0 else 1.0

    return {
        "width": w, "height": h,
        "aspect_ratio": aspect_ratio,
        "variance": variance,
        "noise": noise,
        "edges": edge_density,
        "color_balance": color_balance,
        "saturation": saturation
    }


def score_features(f: dict, filename: str):
    """Score OpenCV features for deepfake probability"""
    score   = 40
    reasons = []
    name    = filename.lower()

    # Filename keyword check
    ai_keywords = [
        "ai", "dalle", "midjourney", "stable",
        "diffusion", "deepfake", "generated",
        "synthetic", "gan", "fake", "flux", "sd"
    ]
    if any(k in name for k in ai_keywords):
        score += 30
        reasons.append(
            "Filename contains AI/deepfake "
            "indicator keywords"
        )

    # Low variance = AI over-smoothing
    if f["variance"] < 800:
        score += 18
        reasons.append(
            "Extremely low pixel variance — "
            "over-smooth texture typical of GAN"
        )
    elif f["variance"] < 1500:
        score += 10
        reasons.append(
            "Low pixel variance — smoother than "
            "natural photographs"
        )

    # AI standard resolutions
    ai_sizes = [256, 512, 768, 1024, 1536, 2048]
    if f["width"] in ai_sizes or f["height"] in ai_sizes:
        score += 12
        reasons.append(
            f"Resolution {f['width']}x{f['height']} "
            "matches AI generator standard output"
        )

    # Perfect aspect ratios
    common_ratios = [1.0, 1.778, 1.5, 0.667, 1.333]
    if any(
        abs(f["aspect_ratio"] - r) < 0.01
        for r in common_ratios
    ):
        score += 8
        reasons.append(
            "Aspect ratio matches standard "
            "AI generation format"
        )

    # Low noise = not from real camera
    if f["noise"] < 80:
        score += 12
        reasons.append(
            "Very low noise — no natural "
            "camera sensor grain detected"
        )
    elif f["noise"] < 200:
        score += 6
        reasons.append(
            "Below-average noise level — "
            "may indicate synthetic generation"
        )

    # Color imbalance
    if f["color_balance"] > 30:
        score += 8
        reasons.append(
            "Abnormal color channel distribution — "
            "possible GAN artifact"
        )

    # Over-saturated
    if f["saturation"] > 160:
        score += 6
        reasons.append(
            "Above-average saturation — "
            "AI images often oversaturated"
        )

    # Low edge density
    if f["edges"] < 5.0:
        score += 7
        reasons.append(
            "Unusually low edge density — "
            "surfaces are unnaturally smooth"
        )

    score = min(max(score, 3), 97)
    return score, reasons


def get_verdict(score: int) -> dict:
    if score >= 70:
        return {
            "verdict": "DEEPFAKE",
            "label":   "AI / DEEPFAKE DETECTED",
            "risk":    "HIGH RISK"
        }
    elif score >= 50:
        return {
            "verdict": "SUSPICIOUS",
            "label":   "SUSPICIOUS — VERIFY",
            "risk":    "MEDIUM RISK"
        }
    return {
        "verdict": "REAL",
        "label":   "LIKELY AUTHENTIC",
        "risk":    "LOW RISK"
    }


def get_explanation(verdict: str,
                    reasons: list) -> str:
    base = {
        "DEEPFAKE": (
            "OpenCV analysis detected multiple statistical "
            "anomalies inconsistent with natural photography. "
            "GAN-generated images exhibit characteristic "
            "patterns: unnaturally smooth textures, perfect "
            "dimensions, and atypical noise distributions."
        ),
        "SUSPICIOUS": (
            "OpenCV detected some features deviating from "
            "natural photography norms. Manual verification "
            "is recommended before trusting this image."
        ),
        "REAL": (
            "OpenCV feature extraction found pixel variance, "
            "noise levels, and color distribution consistent "
            "with authentic natural photography."
        ),
    }
    text = base.get(verdict, "Analysis complete.")
    if reasons:
        text += f" Key: {reasons[0]}."
    return text


# ═══════════════════════════════════════════════
# THREAT INTELLIGENCE DATA
# ═══════════════════════════════════════════════

THREAT_DATA = {
    "phishing": {
        "title":      "AI-Generated Phishing Attack",
        "risk_level": "CRITICAL",
        "iocs": [
            "Email from mismatched domain "
            "(paypa1.com instead of paypal.com)",
            "Link to domain registered < 30 days ago",
            "Urgency keywords: suspended, verify, "
            "immediate action required",
            "No SPF/DKIM/DMARC on sender domain",
            "AI-generated body — perfect grammar, "
            "zero errors (WormGPT/FraudGPT signature)",
            "Malicious attachment: .pdf or .docx "
            "with embedded macros",
        ],
        "methodology": (
            "Attacker uses WormGPT or FraudGPT AI tools "
            "to generate perfectly written spear phishing "
            "emails using victim data from LinkedIn and "
            "social media. Emails bypass traditional "
            "spam filters due to perfect grammar."
        ),
        "detection": (
            "AI-powered email gateway scanning, "
            "URL reputation check, domain age verification, "
            "DMARC validation, sandbox analysis"
        ),
        "mitigation": (
            "Enable DMARC/DKIM/SPF records, deploy AI email "
            "security gateway, enforce MFA on all accounts, "
            "conduct phishing awareness training"
        ),
        "tools": [
            "Proofpoint", "Microsoft Defender",
            "VirusTotal", "MxToolbox",
            "Google Safe Browsing"
        ],
    },
    "ransomware": {
        "title":      "Ransomware / Malware Attack",
        "risk_level": "CRITICAL",
        "iocs": [
            "Mass file renaming with unknown extension "
            "(.locked, .encrypted, .pay2decrypt)",
            "Shadow copy deletion command detected: "
            "vssadmin delete shadows /all",
            "Unusually high disk I/O from unknown process",
            "Outbound C2 communication to Tor hidden service",
            "Ransom note files created: README.txt, "
            "!!!DECRYPT!!!.html",
            "Windows Defender and backup services disabled",
        ],
        "methodology": (
            "Initial access via phishing email or exploit kit. "
            "Malware establishes persistence, escalates "
            "privileges, moves laterally, exfiltrates data, "
            "then encrypts all files. Ransom demanded "
            "in Bitcoin or Monero."
        ),
        "detection": (
            "EDR behavioral analysis, file integrity "
            "monitoring, network traffic analysis, "
            "honeypot file triggering"
        ),
        "mitigation": (
            "Maintain offline backups (3-2-1 rule), "
            "regular patching, least privilege access, "
            "network segmentation, deploy EDR solution"
        ),
        "tools": [
            "CrowdStrike Falcon", "SentinelOne",
            "Malwarebytes", "Splunk", "Wireshark"
        ],
    },
    "credential": {
        "title":      "Credential Theft Attack",
        "risk_level": "HIGH",
        "iocs": [
            "LSASS.exe accessed by non-system process "
            "(Mimikatz signature detected)",
            "Login from new geographic location",
            "Impossible travel — two logins from different "
            "countries within 1 hour",
            "Pass-the-hash attack detected in auth logs",
            "Kerberoasting activity in Active Directory",
        ],
        "methodology": (
            "Attacker uses Mimikatz to dump NTLM credential "
            "hashes from Windows LSASS memory. Stolen hashes "
            "used for pass-the-hash lateral movement. "
            "Credentials also bought from dark web markets."
        ),
        "detection": (
            "SIEM log correlation, UEBA baseline profiling, "
            "impossible travel detection, EDR memory scanning"
        ),
        "mitigation": (
            "Enforce MFA on all accounts, implement PAM, "
            "regular credential rotation, monitor LSASS "
            "process access, Zero Trust architecture"
        ),
        "tools": [
            "Microsoft Sentinel", "CyberArk PAM",
            "IBM QRadar", "Splunk SIEM", "Darktrace"
        ],
    },
    "bruteforce": {
        "title":      "Brute-Force Attack",
        "risk_level": "HIGH",
        "iocs": [
            "100+ failed login attempts from same IP "
            "within 5 minutes",
            "Login attempts for non-existent usernames",
            "Fixed-interval automated request pattern "
            "(1 attempt per second = tool signature)",
            "Distributed botnet — same pattern "
            "from multiple IPs",
            "Sequential passwords from rockyou.txt "
            "wordlist detected",
        ],
        "methodology": (
            "Attacker uses Hydra, Medusa, or Burp Intruder "
            "to automate login attempts using dictionary "
            "attacks with rockyou.txt (14M passwords) or "
            "credential stuffing with breached data pairs."
        ),
        "detection": (
            "SIEM authentication log analysis, "
            "rate limiting alerts, IP reputation check, "
            "behavioral pattern detection"
        ),
        "mitigation": (
            "Account lockout after 5 failed attempts, "
            "CAPTCHA enforcement, rate limiting, MFA, "
            "IP allowlisting for admin panels"
        ),
        "tools": [
            "Fail2Ban", "Cloudflare WAF",
            "ModSecurity", "AWS WAF", "Splunk"
        ],
    },
    "suspicious": {
        "title":      "Suspicious Login Behavior",
        "risk_level": "MEDIUM",
        "iocs": [
            "Login from Tor exit node or "
            "commercial VPN IP address",
            "First-time access to sensitive "
            "file directories after login",
            "Bulk file download — GB-level "
            "transfer within minutes",
            "Login at unusual hours "
            "(2-4 AM in victim's timezone)",
            "Multiple privilege escalation "
            "attempts after successful login",
        ],
        "methodology": (
            "Attacker with stolen valid credentials logs in "
            "and behaves suspiciously — accesses data outside "
            "normal patterns, downloads files in bulk, "
            "or attempts lateral movement and privilege "
            "escalation across the network."
        ),
        "detection": (
            "UEBA ML baseline profiling, impossible travel "
            "detection, DLP monitoring, privileged session "
            "recording, SIEM correlation rules"
        ),
        "mitigation": (
            "Zero-trust architecture, MFA enforcement, "
            "DLP tools, privileged session recording, "
            "behavioral analytics with SIEM"
        ),
        "tools": [
            "Exabeam UEBA", "Varonis",
            "Microsoft Sentinel", "Securonix", "QRadar"
        ],
    },
}


def get_threat_data(threat_type: str) -> dict:
    return THREAT_DATA.get(threat_type)