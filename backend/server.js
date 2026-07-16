// ============================================================
// AI PHISHING DETECTOR - BACKEND SERVER
// Tech: Node.js + Express
// Role: Represents the Load Balancer + API Gateway + Microservices
// Port: 5000
//
// System Flow:
// [Client App :5173] -> [Load Balancer] -> [API Gateway /api/*]
//   -> [AI Microservice: evaluatePhishing()] -> [Mock DB: urlHistory]
// ============================================================

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());               // Allow frontend to call this API
app.use(express.json());       // Parse JSON request bodies

// ─── Mock Database ────────────────────────────────────────────
// Stores scan history in memory (no real DB needed for this demo)
const urlHistory = [];

// ─── AI Microservice Logic ────────────────────────────────────
// This function simulates what an AI model would do:
// It checks multiple heuristics and returns a risk score + flags.
function evaluatePhishing(url) {
  let score = 0;
  const flags = [];   // Reasons why this URL is risky

  // 1. Not using HTTPS is risky
  if (!url.startsWith('https://')) {
    score += 20;
    flags.push('Does not use HTTPS (insecure connection)');
  }

  // 2. Suspicious keywords in the URL
  const suspiciousWords = ['login', 'secure', 'account', 'update', 'banking', 'verify', 'password', 'confirm', 'signin'];
  suspiciousWords.forEach(word => {
    if (url.toLowerCase().includes(word)) {
      score += 15;
      flags.push(`Contains suspicious keyword: "${word}"`);
    }
  });

  // 3. Very long URL is often a sign of obfuscation
  if (url.length > 75) {
    score += 15;
    flags.push(`URL is very long (${url.length} characters) — possible obfuscation`);
  }

  // 4. "@" symbol in URL is a classic phishing trick
  // e.g., http://real-bank.com@evil.com sends you to evil.com
  if (url.includes('@')) {
    score += 40;
    flags.push('Contains "@" symbol — a classic phishing trick to disguise the real domain');
  }

  // 5. Multiple subdomains can be a phishing sign
  // e.g., paypal.com.login.fakesite.com
  const domainPart = url.replace(/https?:\/\//, '').split('/')[0];
  if ((domainPart.match(/\./g) || []).length > 3) {
    score += 15;
    flags.push('Too many subdomains — may be trying to look like a real site');
  }

  // 6. Unusual TLDs (Top Level Domains) common in phishing
  const suspiciousTLDs = ['.xyz', '.top', '.club', '.info', '.biz', '.online'];
  if (suspiciousTLDs.some(tld => url.toLowerCase().includes(tld))) {
    score += 20;
    flags.push('Uses a suspicious domain extension (.xyz, .top, etc.)');
  }

  // Cap score at 99 for display purposes
  score = Math.min(score, 99);

  // Final verdict
  if (score >= 40) {
    return { isPhishing: true, confidence: score, message: '🚨 High Risk: This URL shows strong signs of a phishing attack.', flags };
  } else if (score >= 20) {
    return { isPhishing: false, confidence: score, message: '⚠️ Medium Risk: This URL looks suspicious. Proceed with caution.', flags };
  } else {
    return { isPhishing: false, confidence: score, message: '✅ Low Risk: This URL appears to be safe.', flags };
  }
}

// ─── API Gateway Routes ───────────────────────────────────────

// Health check route (to confirm the server is running)
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'AI Phishing Detector API Gateway is running!', port: PORT });
});

// Main evaluation route — the AI microservice endpoint
app.post('/api/evaluate', (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required.' });
  }

  console.log(`[API Gateway] Received request to evaluate: ${url}`);

  // Pass to AI microservice
  const result = evaluatePhishing(url);

  // Save to mock DB
  urlHistory.push({ url, ...result, timestamp: new Date().toISOString() });

  console.log(`[AI Microservice] Result → isPhishing: ${result.isPhishing}, score: ${result.confidence}`);

  // Simulate a small processing delay (like a real network call)
  setTimeout(() => {
    res.json(result);
  }, 800);
});

// History route — get all past scans from mock DB
app.get('/api/history', (req, res) => {
  res.json(urlHistory.slice(-10).reverse()); // Return last 10 scans
});

// ─── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('===========================================');
  console.log(`  🛡️  AI Phishing Detector Backend`);
  console.log(`  🌐 API Gateway: http://localhost:${PORT}`);
  console.log(`  📡 Endpoints:`);
  console.log(`     GET  /            → Health Check`);
  console.log(`     POST /api/evaluate → Analyze URL`);
  console.log(`     GET  /api/history  → Scan History`);
  console.log('===========================================');
});
