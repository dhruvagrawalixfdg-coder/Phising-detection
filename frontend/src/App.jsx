import { useState } from 'react';

// ============================================================
// AI PHISHING DETECTOR - REACT FRONTEND
// Role: Client Application in the System Flow
// Flow: [Client App] -> [API Gateway on port 5000] -> [Backend Logic]
// ============================================================

function App() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  // Send URL to our Backend API Gateway
  const checkUrl = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('https://phising-detection-0ety.onrender.com/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server error');
      }

      const data = await response.json();
      setResult(data);

      // Add to history
      setHistory(prev => [{ url: url.trim(), ...data, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 5));
    } catch (err) {
      setError(`⚠️ ${err.message}. Make sure the backend server is running on port 5000.`);
    } finally {
      setLoading(false);
    }
  };

  // Risk level styling
  const getRiskStyle = (isPhishing, confidence) => {
    if (isPhishing) return { badge: 'bg-red-100 text-red-700 border-red-200', bar: 'bg-red-500', card: 'border-red-400 bg-red-50', icon: '🚨' };
    if (confidence >= 20) return { badge: 'bg-yellow-100 text-yellow-700 border-yellow-200', bar: 'bg-yellow-400', card: 'border-yellow-400 bg-yellow-50', icon: '⚠️' };
    return { badge: 'bg-green-100 text-green-700 border-green-200', bar: 'bg-green-500', card: 'border-green-400 bg-green-50', icon: '✅' };
  };

  const style = result ? getRiskStyle(result.isPhishing, result.confidence) : null;

  // Quick test URLs for easy demo
  const quickTests = [
    { label: '✅ Safe', url: 'https://google.com' },
    { label: '⚠️ Suspicious', url: 'http://secure-login-update.com' },
    { label: '🚨 Phishing', url: 'http://update-account-verify.xyz@banking-login.com' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-4">
      {/* Header */}
      <div className="max-w-3xl mx-auto pt-10 pb-6 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-sm px-4 py-1.5 rounded-full mb-4">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          System Online · API Gateway Active
        </div>
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          🛡️ AI Phishing Detector
        </h1>
        <p className="text-slate-400 text-base">
          Paste any URL below. Our AI microservice will analyze it for phishing threats.
        </p>
      </div>

      {/* Architecture Badge */}
      <div className="max-w-3xl mx-auto mb-8">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400 font-mono">
          {['Client App', 'Load Balancer', 'API Gateway :5000', 'Microservice (AI)', 'Mock DB'].map((item, i, arr) => (
            <span key={item} className="flex items-center gap-2">
              <span className="bg-slate-800 border border-slate-700 px-2 py-1 rounded">{item}</span>
              {i < arr.length - 1 && <span className="text-indigo-400">→</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Main Card */}
      <div className="max-w-3xl mx-auto bg-slate-800/60 backdrop-blur border border-slate-700 rounded-2xl p-6 shadow-2xl">

        {/* Quick Test Buttons */}
        <div className="mb-5">
          <p className="text-xs text-slate-400 mb-2">Quick Tests:</p>
          <div className="flex flex-wrap gap-2">
            {quickTests.map(t => (
              <button
                key={t.url}
                onClick={() => setUrl(t.url)}
                className="text-xs bg-slate-700 hover:bg-slate-600 border border-slate-600 px-3 py-1.5 rounded-lg transition-colors"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={checkUrl} className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter URL (e.g. https://example.com)"
            className="flex-1 bg-slate-900/80 border border-slate-600 text-white placeholder-slate-500 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:cursor-not-allowed px-6 py-3 rounded-xl font-semibold transition-all active:scale-95 whitespace-nowrap"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Analyzing...
              </span>
            ) : '🔍 Analyze URL'}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="mb-4 bg-red-900/40 border border-red-600 text-red-300 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        {/* Result */}
        {result && style && (
          <div className={`border-2 rounded-xl p-5 mb-4 transition-all ${style.card}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="text-2xl mr-2">{style.icon}</span>
                <span className={`text-sm font-bold border px-2 py-0.5 rounded-full ${style.badge}`}>
                  {result.isPhishing ? 'PHISHING DETECTED' : result.confidence >= 20 ? 'SUSPICIOUS' : 'SAFE'}
                </span>
              </div>
              <span className="text-xs text-slate-500 font-mono">{result.confidence}% threat score</span>
            </div>

            <p className="text-slate-800 font-medium mb-4">{result.message}</p>

            {/* Progress Bar */}
            <div>
              <div className="flex justify-between text-xs text-slate-600 mb-1">
                <span>Threat Level</span>
                <span>{result.confidence}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-700 ${style.bar}`}
                  style={{ width: `${Math.max(result.confidence, 3)}%` }}
                />
              </div>
            </div>

            {/* Flags */}
            {result.flags && result.flags.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-slate-600 mb-1">Detected Issues:</p>
                <ul className="space-y-1">
                  {result.flags.map((flag, i) => (
                    <li key={i} className="text-xs text-slate-700 flex items-center gap-1.5">
                      <span className="text-red-500">•</span> {flag}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div>
            <p className="text-xs text-slate-400 mb-2 font-semibold uppercase tracking-wider">Recent Scans</p>
            <div className="space-y-2">
              {history.map((item, i) => {
                const s = getRiskStyle(item.isPhishing, item.confidence);
                return (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2 text-xs cursor-pointer hover:border-slate-500 transition-colors"
                    onClick={() => setUrl(item.url)}
                  >
                    <span className="text-slate-300 truncate flex-1">{item.icon || s.icon} {item.url}</span>
                    <span className={`ml-2 shrink-0 px-2 py-0.5 rounded-full border font-bold ${s.badge}`}>
                      {item.isPhishing ? 'Phishing' : item.confidence >= 20 ? 'Suspicious' : 'Safe'}
                    </span>
                    <span className="text-slate-500 ml-2 shrink-0">{item.time}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <p className="text-center text-slate-600 text-xs mt-6">
        Built with React · Tailwind CSS · Node.js · Express &nbsp;|&nbsp; AI Phishing Detection System
      </p>
    </div>
  );
}

export default App;
