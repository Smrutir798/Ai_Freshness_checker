import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import UploadComponent from "./components/UploadComponent";
import ResultCard from "./components/ResultCard";
import HistoryPanel from "./components/HistoryPanel";
import StatsDashboard from "./components/StatsDashboard";
import WasteTracker from "./components/WasteTracker";
import Confetti from "./components/Confetti";
import { FiActivity, FiClock, FiTrash2, FiSun, FiMoon, FiPieChart, FiTrendingDown } from "react-icons/fi";

const API_BASE = "/api";

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showWasteTracker, setShowWasteTracker] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showConfetti, setShowConfetti] = useState(0);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved ? JSON.parse(saved) : window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Apply dark mode class to document
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  // Fetch history on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/history`);
      setHistory(data);
    } catch {
      // silent fail
    }
  };

  const handleAnalyze = useCallback(async (file) => {
    setError(null);
    setResult(null);
    setLoading(true);
    setPreviewUrl(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append("image", file);

    try {
      const { data } = await axios.post(`${API_BASE}/analyze`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 90000,
      });
      setResult(data);
      fetchHistory();
      
      // Trigger confetti for fresh items with high freshness score
      const firstItem = data.result?.food_items?.[0];
      if (firstItem?.class === "Fresh" && firstItem?.freshness_score >= 80) {
        setShowConfetti((prev) => prev + 1);
      }
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.message ||
        "Analysis failed. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleClearHistory = async () => {
    try {
      await axios.delete(`${API_BASE}/history`);
      setHistory([]);
    } catch {
      // silent
    }
  };

  const handleHistorySelect = (item) => {
    setResult(item);
    setPreviewUrl(null);
    setShowHistory(false);
    setError(null);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      {/* Confetti for fresh items */}
      <Confetti trigger={showConfetti} />
      
      {/* Header */}
      <header className="w-full py-5 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <span className="text-xl">🍎</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
                FreshScan
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                AI Food Freshness Detector
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl text-slate-500 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all"
              title={darkMode ? "Light Mode" : "Dark Mode"}
            >
              {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>

            {/* Stats Dashboard */}
            <button
              onClick={() => {
                setShowStats(!showStats);
                setShowHistory(false);
                setShowWasteTracker(false);
              }}
              className={`p-2 rounded-xl transition-all ${
                showStats
                  ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400"
                  : "text-slate-500 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
              }`}
              title="Statistics"
            >
              <FiPieChart size={18} />
            </button>

            {/* Waste Tracker */}
            <button
              onClick={() => {
                setShowWasteTracker(!showWasteTracker);
                setShowHistory(false);
                setShowStats(false);
              }}
              className={`p-2 rounded-xl transition-all ${
                showWasteTracker
                  ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                  : "text-slate-500 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/30"
              }`}
              title="Waste Tracker"
            >
              <FiTrendingDown size={18} />
            </button>
            
            <button
              onClick={() => {
                setShowHistory(!showHistory);
                setShowStats(false);
                setShowWasteTracker(false);
              }}
              className="glass-btn !py-2 !px-4 text-sm flex items-center gap-2"
            >
              <FiClock size={14} />
              History
              {history.length > 0 && (
                <span className="bg-white/30 text-xs px-2 py-0.5 rounded-full">
                  {history.length}
                </span>
              )}
            </button>
            {history.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                title="Clear history"
              >
                <FiTrash2 size={16} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 pb-12">
        {/* History Panel (slide-over) */}
        {showHistory && (
          <div className="fade-in mb-8">
            <HistoryPanel
              history={history}
              onSelect={handleHistorySelect}
              onClose={() => setShowHistory(false)}
            />
          </div>
        )}

        {/* Stats Dashboard */}
        {showStats && (
          <div className="fade-in mb-8">
            <StatsDashboard
              history={history}
              onClose={() => setShowStats(false)}
            />
          </div>
        )}

        {/* Waste Tracker */}
        {showWasteTracker && (
          <div className="fade-in mb-8">
            <WasteTracker
              history={history}
              onClose={() => setShowWasteTracker(false)}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Upload */}
          <div className="space-y-6">
            <UploadComponent onAnalyze={handleAnalyze} loading={loading} />

            {/* Preview */}
            {previewUrl && (
              <div className="glass p-4 fade-in">
                <p className="text-xs text-slate-400 font-medium mb-3 uppercase tracking-wider">
                  Image Preview
                </p>
                <img
                  src={previewUrl}
                  alt="Food preview"
                  className="w-full max-h-72 object-contain rounded-xl"
                />
              </div>
            )}
          </div>

          {/* Right: Results */}
          <div className="space-y-6">
            {loading && (
              <div className="glass p-12 flex flex-col items-center gap-4 fade-in">
                <div className="spinner" />
                <div className="text-center">
                  <p className="text-slate-700 dark:text-slate-200 font-medium">
                    Analyzing freshness...
                  </p>
                  <p className="text-slate-400 text-sm mt-1">
                    AI is inspecting your food image
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="glass p-6 border border-red-200 dark:border-red-800 fade-in">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-red-500 text-sm font-bold">!</span>
                  </div>
                  <div>
                    <p className="text-red-600 dark:text-red-400 font-medium text-sm">
                      Analysis Failed
                    </p>
                    <p className="text-red-400 dark:text-red-300 text-sm mt-1">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {result && !loading && (
              <div className="space-y-4 fade-in">
                <div className="flex items-center gap-2 mb-2">
                  <FiActivity className="text-indigo-400" size={18} />
                  <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                    Analysis Results
                  </h2>
                </div>
                {result.result?.food_items?.map((item, idx) => (
                  <ResultCard key={idx} item={item} index={idx} />
                ))}
                {result.timestamp && (
                  <p className="text-xs text-slate-400 text-right">
                    Analyzed: {new Date(result.timestamp).toLocaleString()}
                  </p>
                )}
              </div>
            )}

            {!result && !loading && !error && (
              <div className="glass p-12 flex flex-col items-center gap-4 text-center">
                <div className="text-5xl animate-float">🔬</div>
                <div>
                  <p className="text-slate-500 dark:text-slate-300 font-medium">
                    No analysis yet
                  </p>
                  <p className="text-slate-400 text-sm mt-1">
                    Upload a food image to get started
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-slate-400 text-xs">
        Powered by OpenRouter Vision AI &middot; Built with React & Express
      </footer>
    </div>
  );
}
