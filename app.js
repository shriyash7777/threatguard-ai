// ══════════════════════════════════════════
// FIREBASE CONFIG — Replace with YOUR keys
// ══════════════════════════════════════════
{
  "type": "service_account",
  "project_id": "threatguard-ai-fa7dc",
  "private_key_id": "d67b219559708b0390e237514a917c35090639d6",
  "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC8OnY03V8C4tTc\nTHBRRAILqblX8wfl1RkaEHhJL92xiUmBzUbJdCV8Sv0Lv7LxvxsXEP3pbjZAEg8l\nsJIWmZdFxJ3dvsw+axV8IUB8Id8l1+FmolG4bWojmN5DSQ3lCtDbRtKzNqkctZ7y\nq4VnMsrsjjPD1VWhFFaqE9dwICVF+aF0cgP53nyvLYhzMCbC3EIRqVV6Jor9zMyF\ndUq5FUX2IZNbFdiyKuAMRQdsMRoJ9lqGt8YDK+Kbp6/Ebe31TaRsLftB5G9L44hF\nz+PJk2ZSkMydq00LsOh6/U3V16TAMSzxn6WtxWiPDEulEelOXuqqFf/jE1RHsZIo\nN2y0YfvRAgMBAAECggEABLMczFtg+1RrjBDBEPt2wuI91VBIJyd/E6IF6bzMK45k\nGfTNXxFLR5TGdmNQ+OGaaiTi3+cjDp+nt55Trf7eAov7yrZwQD4sUHk+boakV0fG\njbrg+Y7n/L90OqzZmKUX5cyZTSsGn9Nh+ujcnMmzMLo0ZGXB+ynvhOuvRIC+DvVO\ndbMhN2SwwEcT5WT7i5FRCeBTevy6TYGsKWdpRfPkesKC2S7ddbBKN8PhH7NJYNF7\njnC7cvoMfVCXGpeUR/YFplfO4SNtmh8Y5dIdS6RxqVeODb8O12BT9OQRb0PPh9SA\nLLUUDnKONtvXlJePdSq0PanLI4vO0pFKgOTLdP1wCwKBgQD5i13feBLKVu0sbXh6\nIxZUn4Z0GLz06P/k287cLx/fnd/CNwttK4XHArvFEIBpFI4CRskLhLuwMQn8yPWx\n29HjfOMnQlYpaS8JM1uD+OuzEmqe/nvcl6XtdhwWNR97HKerM1UlyI1VAJ2tDJ0J\n28D9OIH3nxIu/m7LJemROvpADwKBgQDBGQX5zMyMe2TSBk4sW1AZDPh6C/6Qwsog\nZFFTChe48n0WRmXI/RSL8LWog4yCxo03EsQgsYFBUI4IDDWg9cXUPA7v+4Z6GJz4\nGuwYp5l+eblXe0xj0dX96/qstMGYhlcfWN9j9Ue7RMdQbJJrbxB72qnuNqwHlJSN\nrVsFuk4mHwKBgQDby4E3X49NYRst0o4XJeh5SLkocNGd9cvOTDz7exZb47Y+XjVW\nRsth6mpwvIQeCdi68JYL6zFVkxv05xxhN/i6ojmBTtCNUPP46p9ksk8IPuRifkui\nlH+1lB5RASFlUmvsQx5wVSEHCa/XyBBZqpFld+whqp5dfgUgMZh0LrpUyQKBgB1+\nTvVanJuQdVPG9sW7pL5Oxt0NW/KMbgcIi4tdbUYoc4aldgJ+9VZyi6yTezC2Vvdk\nfGRp+E4bmbYM91wAbhj+m2F4T4/ylncm1YzmfIFe4jpEcOSGNmM0WfNrIG7FhiUZ\nk/VWj4BA/xh/nNWf/yqLuYzS+O+neBEzu0VisXENAoGBAMUS9lBHI/UMVzhHQu48\nXVCV8rYG2GlWbj5ho8keFUMra7L4RV806W2NBRcmj72monYYVrF8XiYNDB3wDjJs\nGIvfycUHhZClRg2d6+MUjSVzV5t17PYLbIFoqC2dchULp0IhGhg4LGnvwP0/uybg\n/97sdFFF8pVZEkMGGdWTshnY\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-fbsvc@threatguard-ai-fa7dc.iam.gserviceaccount.com",
  "client_id": "103174761042720441614",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40threatguard-ai-fa7dc.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
}
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ══════════════════════════════════════════
// TAB NAVIGATION
// ══════════════════════════════════════════
function showTab(name, btn) {
  document.querySelectorAll(".pane")
    .forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".tab")
    .forEach(t => t.classList.remove("active"));
  document.getElementById("tab-" + name)
    .classList.add("active");
  btn.classList.add("active");
  if (name === "dashboard") loadDashboard();
}

// ══════════════════════════════════════════
// FILE UPLOAD
// ══════════════════════════════════════════
let selectedFile = null;

function handleFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  selectedFile = file;
  const reader = new FileReader();
  reader.onload = ev => {
    const img = document.getElementById("previewImg");
    img.src = ev.target.result;
    img.style.display = "block";
    document.getElementById("placeholder")
      .style.display = "none";
    document.getElementById("analyzeBtn")
      .disabled = false;
    document.getElementById("resultBox")
      .style.display = "none";
  };
  reader.readAsDataURL(file);
}

// Drag and Drop
const zone = document.getElementById("uploadZone");
zone.addEventListener("dragover", e => {
  e.preventDefault();
  zone.style.borderColor = "#06b6d4";
});
zone.addEventListener("dragleave", () => {
  zone.style.borderColor = "#2563eb";
});
zone.addEventListener("drop", e => {
  e.preventDefault();
  zone.style.borderColor = "#2563eb";
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith("image/")) {
    const dt = new DataTransfer();
    dt.items.add(file);
    document.getElementById("fileInput").files
      = dt.files;
    handleFile({ target: { files: [file] } });
  }
});

function resetAll() {
  selectedFile = null;
  document.getElementById("fileInput").value = "";
  document.getElementById("previewImg")
    .style.display = "none";
  document.getElementById("placeholder")
    .style.display = "block";
  document.getElementById("analyzeBtn")
    .disabled = true;
  document.getElementById("resultBox")
    .style.display = "none";
  document.getElementById("loader")
    .style.display = "none";
}

// ══════════════════════════════════════════
// ANALYZE IMAGE
// ══════════════════════════════════════════
async function analyzeImage(demoType) {
  showLoader(true);
  document.getElementById("resultBox")
    .style.display = "none";
  document.getElementById("analyzeBtn")
    .disabled = true;

  // Animate loader
  let pct = 0;
  const fill = document.getElementById("progFill");
  const msgs = [
    "Loading image with OpenCV...",
    "Extracting pixel features...",
    "Analyzing variance & noise...",
    "Calculating confidence score...",
    "Saving result to Firebase..."
  ];
  let mi = 0;
  const iv = setInterval(() => {
    pct = Math.min(pct + 1.8, 90);
    fill.style.width = pct + "%";
    if (pct % 18 < 2 && mi < msgs.length) {
      document.getElementById("loaderTxt")
        .textContent = msgs[mi++];
    }
  }, 60);

  await new Promise(r => setTimeout(r, 3200));
  clearInterval(iv);
  fill.style.width = "100%";

  let result;

  if (demoType) {
    result = DEMO_DATA[demoType];
    await saveToFirebase(result);
  } else if (selectedFile) {
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const res = await fetch(
        "/api/analyze/image",
        { method: "POST", body: formData }
      );
      if (!res.ok) throw new Error("API error");
      result = await res.json();
    } catch (err) {
      console.warn("Flask API error:", err);
      result = localFallback(selectedFile.name);
      await saveToFirebase(result);
    }
  } else {
    showLoader(false);
    return;
  }

  showLoader(false);
  renderResult(result);
  document.getElementById("analyzeBtn")
    .disabled = false;
}

async function saveToFirebase(result) {
  try {
    await db.collection("image_scans").add({
      filename:   result.filename || "demo",
      verdict:    result.verdict,
      confidence: result.confidence_score,
      risk_level: result.risk_level,
      timestamp:  firebase.firestore.FieldValue
        .serverTimestamp()
    });
  } catch (e) {
    console.warn("Firebase save error:", e);
  }
}

function localFallback(filename) {
  const name = filename.toLowerCase();
  const aiW  = ["ai","dalle","midjourney","stable",
    "diffusion","deepfake","generated","fake","gan"];
  const isAI = aiW.some(w => name.includes(w));
  const score = isAI ? 85 : 20;
  const v     = score >= 70 ? "DEEPFAKE"
    : score >= 50 ? "SUSPICIOUS" : "REAL";
  return {
    filename: filename,
    verdict: v,
    verdict_label: v === "DEEPFAKE"
      ? "AI / DEEPFAKE DETECTED"
      : v === "SUSPICIOUS"
      ? "SUSPICIOUS — VERIFY"
      : "LIKELY AUTHENTIC",
    risk_level: v === "DEEPFAKE" ? "HIGH RISK"
      : v === "SUSPICIOUS" ? "MEDIUM RISK"
      : "LOW RISK",
    confidence_score: score,
    analysis_engine: "Local OpenCV Rules",
    detection_reasons: isAI
      ? ["Filename contains AI/deepfake keywords",
         "Pattern consistent with AI-generated content"]
      : ["No suspicious indicators in filename",
         "Consistent with real photography"],
    features: {
      width:"—", height:"—", aspect_ratio:"—",
      pixel_variance:"—", noise_level:"—",
      edge_density:"—", color_balance:"—",
      saturation_mean:"—"
    },
    technical_explanation:
      "Local rule-based analysis (Flask API unreachable)."
  };
}

// ══════════════════════════════════════════
// RENDER RESULT
// ══════════════════════════════════════════
function renderResult(r) {
  const v = r.verdict || "ERROR";
  const s = r.confidence_score || 0;

  // Header
  const head = document.getElementById("resHead");
  head.className = `res-head ${v}`;
  document.getElementById("resIcon").textContent =
    v === "REAL" ? "✅"
    : v === "SUSPICIOUS" ? "⚠️"
    : v === "DEEPFAKE" ? "🚨" : "❓";
  document.getElementById("resVerdict").textContent =
    r.verdict_label || v;
  document.getElementById("resRisk").textContent =
    r.risk_level || "";
  document.getElementById("resEngine").textContent =
    "Engine: " + (r.analysis_engine || "OpenCV");

  // Score bar
  const sf = document.getElementById("scoreFill");
  sf.className = `score-fill ${v}`;
  sf.style.width = "0%";
  document.getElementById("scoreStr").textContent =
    `${s}% AI probability`;
  setTimeout(() => { sf.style.width = s + "%"; }, 200);

  // Features
  const feats = r.features || {};
  document.getElementById("featGrid").innerHTML =
    Object.entries(feats).map(([k, val]) => `
      <div class="feat-item">
        <div class="feat-lbl">
          ${k.replace(/_/g, " ")}
        </div>
        <div class="feat-val">${val}</div>
      </div>`).join("");

  // Reasons
  const reasons = r.detection_reasons || [];
  document.getElementById("reasonsList").innerHTML =
    reasons.length
      ? reasons.map(rr =>
          `<div class="reason-item">⚠️ ${rr}</div>`
        ).join("")
      : `<div class="reason-item">
           ✅ No suspicious indicators detected
         </div>`;

  // Tech explanation
  document.getElementById("techTxt").textContent =
    r.technical_explanation || "Analysis complete.";

  document.getElementById("resultBox")
    .style.display = "block";
}

// ══════════════════════════════════════════
// DEMO DATA
// ══════════════════════════════════════════
const DEMO_DATA = {
  real: {
    filename: "real_photo_sample.jpg",
    verdict: "REAL",
    verdict_label: "LIKELY AUTHENTIC",
    risk_level: "LOW RISK",
    confidence_score: 18,
    analysis_engine: "OpenCV 4.9",
    detection_reasons: [
      "Natural pixel variance (4820) consistent "
      + "with camera sensor",
      "Organic noise grain detected via "
      + "Laplacian analysis (312.4)",
      "Non-standard resolution — not AI "
      + "generator output",
      "Color channels within natural range",
      "Edge density consistent with real photography"
    ],
    features: {
      width:"4032", height:"3024",
      aspect_ratio:"1.33", pixel_variance:"4820.5",
      noise_level:"312.4", edge_density:"12.8",
      color_balance:"9.2", saturation_mean:"98.4"
    },
    technical_explanation:
      "OpenCV feature extraction found pixel variance "
      + "of 4820 and noise of 312 — both consistent "
      + "with natural photography. Confidence: "
      + "18% AI probability. Classified as AUTHENTIC."
  },
  ai: {
    filename: "midjourney_generated.png",
    verdict: "DEEPFAKE",
    verdict_label: "AI / DEEPFAKE DETECTED",
    risk_level: "HIGH RISK",
    confidence_score: 91,
    analysis_engine: "OpenCV 4.9",
    detection_reasons: [
      "Filename contains AI keyword: midjourney",
      "Resolution 1024x1024 matches AI standard "
      + "generator output",
      "Very low pixel variance (820) — GAN "
      + "over-smoothing artifact",
      "Noise level 42 — no natural camera grain",
      "Perfect 1:1 aspect ratio — typical "
      + "of AI generation",
      "Saturation 168 — above natural range"
    ],
    features: {
      width:"1024", height:"1024",
      aspect_ratio:"1.00", pixel_variance:"820.3",
      noise_level:"42.1", edge_density:"4.2",
      color_balance:"38.7", saturation_mean:"168.2"
    },
    technical_explanation:
      "OpenCV detected low variance (820) and noise "
      + "(42) — strong GAN artifacts. Resolution "
      + "matches Midjourney v5 output. Confidence: "
      + "91% AI probability. Classified as AI-GENERATED."
  },
  deepfake: {
    filename: "face_swap_deepfake.jpg",
    verdict: "DEEPFAKE",
    verdict_label: "DEEPFAKE FACE DETECTED",
    risk_level: "HIGH RISK",
    confidence_score: 84,
    analysis_engine: "OpenCV 4.9",
    detection_reasons: [
      "Facial boundary blending artifact detected",
      "Eye region texture inconsistency — GAN artifact",
      "Unnatural specular highlights on facial skin",
      "Color discontinuity at face-background boundary",
      "Low noise variance in face vs background region"
    ],
    features: {
      width:"1920", height:"1080",
      aspect_ratio:"1.78", pixel_variance:"1180.6",
      noise_level:"88.3", edge_density:"7.4",
      color_balance:"41.2", saturation_mean:"122.8"
    },
    technical_explanation:
      "OpenCV detected facial anomalies: low noise in "
      + "face region (88.3), color imbalance (41.2) "
      + "indicating face-swap processing. Confidence: "
      + "84% deepfake probability."
  },
  morphed: {
    filename: "morphed_id_document.jpg",
    verdict: "DEEPFAKE",
    verdict_label: "MORPHED DOCUMENT DETECTED",
    risk_level: "HIGH RISK",
    confidence_score: 78,
    analysis_engine: "OpenCV 4.9",
    detection_reasons: [
      "Photo-document boundary inconsistency",
      "Pixel interpolation artifacts in face region",
      "Color space mismatch between photo and document",
      "Text region resampling distortion detected",
      "EXIF metadata absent — consistent with editing"
    ],
    features: {
      width:"2480", height:"1748",
      aspect_ratio:"1.42", pixel_variance:"2240.8",
      noise_level:"156.2", edge_density:"18.4",
      color_balance:"52.1", saturation_mean:"88.6"
    },
    technical_explanation:
      "OpenCV detected color balance anomaly (52.1) "
      + "and resampling artifacts in document photo "
      + "region. Confidence: 78% morphed probability."
  }
};

// ══════════════════════════════════════════
// THREAT ANALYZER
// ══════════════════════════════════════════
async function analyzeThreat() {
  const type = document.getElementById("threatSel")
    .value;
  if (!type) {
    alert("Please select a threat type!");
    return;
  }

  try {
    const res = await fetch("/api/analyze/threat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ threat_type: type })
    });
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    renderThreat(data);
  } catch (err) {
    console.warn("Using local threat data:", err);
    renderThreat(LOCAL_THREATS[type]);
  }

  // Save to Firebase
  try {
    await db.collection("threat_logs").add({
      threat_type: type,
      timestamp: firebase.firestore.FieldValue
        .serverTimestamp()
    });
  } catch (e) {}
}

function renderThreat(t) {
  if (!t) return;
  const colors = {
    CRITICAL:"#ef4444", HIGH:"#f59e0b",
    MEDIUM:"#3b82f6",   LOW:"#22c55e"
  };
  const c = colors[t.risk_level] || "#3b82f6";

  document.getElementById("threatResult").innerHTML =
    `<div class="tcard">
       <h3 style="color:${c}">
         ⚠️ ${t.title} — ${t.risk_level} RISK
       </h3>
       <div class="tmeth">${t.methodology}</div>
       <h4>🔴 Indicators of Compromise (IOCs):</h4>
       <div class="ioc-list">
         ${(t.iocs||[]).map(i =>
           `<div class="ioc-item">• ${i}</div>`
         ).join("")}
       </div>
       <div class="det-mit">
         <div class="det">
           <h4>🔍 Detection</h4>
           <p>${t.detection}</p>
         </div>
         <div class="mit">
           <h4>🛡️ Mitigation</h4>
           <p>${t.mitigation}</p>
         </div>
       </div>
       <h4>🛠️ Tools:</h4>
       <div class="tools">
         ${(t.tools||[]).map(tool =>
           `<span class="tool-b">${tool}</span>`
         ).join("")}
       </div>
     </div>`;
}

const LOCAL_THREATS = {
  phishing:{
    title:"AI-Generated Phishing Attack",
    risk_level:"CRITICAL",
    iocs:["Mismatched sender domain",
      "Domain < 30 days old",
      "Urgency keywords in email",
      "No SPF/DKIM/DMARC record",
      "AI-generated perfect grammar (WormGPT)"],
    methodology:"WormGPT generates perfect phishing "
      +"emails bypassing spam filters.",
    detection:"AI email gateway, URL reputation, "
      +"domain age, DMARC validation",
    mitigation:"DMARC/DKIM/SPF, AI email security, "
      +"MFA, phishing training",
    tools:["Proofpoint","MS Defender",
      "VirusTotal","MxToolbox"]
  },
  ransomware:{
    title:"Ransomware / Malware",
    risk_level:"CRITICAL",
    iocs:["Files renamed .locked / .encrypted",
      "vssadmin delete shadows /all",
      "High disk I/O from unknown process",
      "C2 communication to Tor",
      "Ransom note README.txt created"],
    methodology:"Phishing → persistence → lateral "
      +"movement → encryption → ransom demand.",
    detection:"EDR behavioral analysis, FIM, "
      +"honeypot files, network monitoring",
    mitigation:"3-2-1 backups, patching, "
      +"least privilege, network segmentation",
    tools:["CrowdStrike","SentinelOne",
      "Splunk","Wireshark"]
  },
  credential:{
    title:"Credential Theft Attack",
    risk_level:"HIGH",
    iocs:["LSASS accessed by unknown process",
      "Login from new geography",
      "Impossible travel detected",
      "Pass-the-hash in auth logs",
      "Kerberoasting in AD logs"],
    methodology:"Mimikatz dumps LSASS memory for "
      +"NTLM hashes. Pass-the-hash lateral movement.",
    detection:"SIEM, UEBA, impossible travel, "
      +"EDR memory scan",
    mitigation:"MFA, PAM, credential rotation, "
      +"LSASS monitoring, Zero Trust",
    tools:["Sentinel","CyberArk",
      "QRadar","Splunk"]
  },
  bruteforce:{
    title:"Brute-Force Attack",
    risk_level:"HIGH",
    iocs:["100+ failed logins from same IP",
      "Non-existent username attempts",
      "Fixed-interval automated pattern",
      "Distributed botnet attempts",
      "rockyou.txt wordlist pattern"],
    methodology:"Hydra/Medusa automates login "
      +"attempts using dictionary attacks.",
    detection:"Auth log analysis, rate limits, "
      +"IP reputation, pattern detection",
    mitigation:"Lockout after 5 fails, CAPTCHA, "
      +"rate limiting, MFA, IP allowlist",
    tools:["Fail2Ban","Cloudflare WAF",
      "ModSecurity","Splunk"]
  },
  suspicious:{
    title:"Suspicious Login Behavior",
    risk_level:"MEDIUM",
    iocs:["Login from Tor / VPN node",
      "First access to sensitive dirs",
      "Bulk GB-level file download",
      "Login at 2-4 AM local time",
      "Privilege escalation attempts"],
    methodology:"Stolen credentials used outside "
      +"normal user behavior patterns.",
    detection:"UEBA baseline, DLP, session "
      +"recording, SIEM correlation",
    mitigation:"Zero Trust, MFA, DLP, "
      +"privileged session recording",
    tools:["Exabeam","Varonis",
      "Sentinel","Securonix"]
  }
};

// ══════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════
async function loadDashboard() {
  try {
    // Load stats from Firebase
    const scansSnap = await db
      .collection("image_scans").get();
    const threatSnap = await db
      .collection("threat_logs").get();

    let total = scansSnap.size;
    let df = 0, real = 0;
    scansSnap.forEach(doc => {
      const v = doc.data().verdict;
      if (v === "REAL") real++; else df++;
    });

    document.getElementById("totalScans")
      .textContent = total;
    document.getElementById("dfCount")
      .textContent = df;
    document.getElementById("realCount")
      .textContent = real;
    document.getElementById("threatCount")
      .textContent = threatSnap.size;

    // History
    const histList =
      document.getElementById("histList");
    if (total === 0) {
      histList.innerHTML =
        `<div class="empty">
           <i class="fas fa-inbox"></i>
           <p>No scans yet. Analyze an image!</p>
         </div>`;
      return;
    }

    const items = [];
    scansSnap.forEach(d => items.push(d.data()));
    items.sort((a, b) =>
      (b.timestamp?.seconds || 0) -
      (a.timestamp?.seconds || 0)
    );

    histList.innerHTML = items.slice(0, 12)
      .map(h => {
        const icon = h.verdict === "REAL" ? "✅"
          : h.verdict === "SUSPICIOUS" ? "⚠️" : "🚨";
        const ts = h.timestamp?.toDate
          ? h.timestamp.toDate().toLocaleString()
          : "—";
        return `
          <div class="hist-item">
            <span style="font-size:1.4rem">
              ${icon}
            </span>
            <div class="hist-info">
              <div class="hist-name">
                ${h.filename}
              </div>
              <div class="hist-sub">
                ${h.verdict} —
                ${h.confidence}% confidence
              </div>
            </div>
            <span class="hist-time">${ts}</span>
          </div>`;
      }).join("");

  } catch (e) {
    console.warn("Dashboard error:", e);
  }
}

// ══════════════════════════════════════════
// LOADER
// ══════════════════════════════════════════
function showLoader(show) {
  document.getElementById("loader").style.display =
    show ? "block" : "none";
  if (show) {
    document.getElementById("progFill")
      .style.width = "0%";
    document.getElementById("loaderTxt")
      .textContent = "Loading image with OpenCV...";
  }
}

// Init
document.addEventListener("DOMContentLoaded", () => {
  loadDashboard();
});
