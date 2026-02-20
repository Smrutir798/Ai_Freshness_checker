import { useState, useMemo } from "react";
import { FiX, FiFileText, FiSearch, FiFilter, FiCalendar } from "react-icons/fi";

const classColors = {
  Fresh: "text-emerald-600",
  "Slightly Spoiled": "text-amber-600",
  Spoiled: "text-red-600",
};

const filterOptions = [
  { value: "all", label: "All", emoji: "📋" },
  { value: "Fresh", label: "Fresh", emoji: "✅" },
  { value: "Slightly Spoiled", label: "Slightly Spoiled", emoji: "⚠️" },
  { value: "Spoiled", label: "Spoiled", emoji: "🚫" },
];

const sortOptions = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "freshest", label: "Freshest First" },
  { value: "least-fresh", label: "Least Fresh First" },
];

export default function HistoryPanel({ history, onSelect, onClose }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);

  const filteredHistory = useMemo(() => {
    let filtered = [...history];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((entry) => {
        const foodType = entry.result?.food_items?.[0]?.food_type || "";
        const filename = entry.filename || "";
        return (
          foodType.toLowerCase().includes(query) ||
          filename.toLowerCase().includes(query)
        );
      });
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter((entry) => {
        const cls = entry.result?.food_items?.[0]?.class;
        return cls === filterStatus;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.timestamp) - new Date(b.timestamp);
        case "freshest":
          const aScore = a.result?.food_items?.[0]?.freshness_score || 0;
          const bScore = b.result?.food_items?.[0]?.freshness_score || 0;
          return bScore - aScore;
        case "least-fresh":
          const aScoreL = a.result?.food_items?.[0]?.freshness_score || 0;
          const bScoreL = b.result?.food_items?.[0]?.freshness_score || 0;
          return aScoreL - bScoreL;
        case "newest":
        default:
          return new Date(b.timestamp) - new Date(a.timestamp);
      }
    });

    return filtered;
  }, [history, searchQuery, filterStatus, sortBy]);

  if (history.length === 0) {
    return (
      <div className="glass p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-slate-800 dark:text-slate-100 font-semibold flex items-center gap-2">
            <FiFileText size={16} className="text-indigo-500" />
            Prediction History
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
          >
            <FiX size={16} />
          </button>
        </div>
        <p className="text-slate-400 text-sm text-center py-6">
          No predictions yet. Upload an image to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="glass p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-800 dark:text-slate-100 font-semibold flex items-center gap-2">
          <FiFileText size={16} className="text-indigo-500" />
          Prediction History
          <span className="text-xs text-slate-400 font-normal">
            ({filteredHistory.length}/{history.length})
          </span>
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
        >
          <FiX size={16} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mb-3">
        <FiSearch
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          placeholder="Search foods..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-10 py-2 text-sm rounded-xl bg-slate-100/80 dark:bg-slate-700/80 border border-slate-200/50 dark:border-slate-600/50 text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition ${
            showFilters || filterStatus !== "all" || sortBy !== "newest"
              ? "bg-indigo-100 text-indigo-500 dark:bg-indigo-900/30"
              : "text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600"
          }`}
        >
          <FiFilter size={14} />
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mb-4 p-3 glass-subtle space-y-3 fade-in">
          {/* Status Filter */}
          <div>
            <p className="text-xs text-slate-400 mb-2">Filter by Status</p>
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFilterStatus(opt.value)}
                  className={`px-3 py-1.5 text-xs rounded-lg transition flex items-center gap-1 ${
                    filterStatus === opt.value
                      ? "bg-indigo-500 text-white"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                  }`}
                >
                  <span>{opt.emoji}</span> {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort */}
          <div>
            <p className="text-xs text-slate-400 mb-2">Sort by</p>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-700 border border-slate-200/50 dark:border-slate-600/50 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Reset */}
          {(filterStatus !== "all" || sortBy !== "newest" || searchQuery) && (
            <button
              onClick={() => {
                setFilterStatus("all");
                setSortBy("newest");
                setSearchQuery("");
              }}
              className="text-xs text-indigo-500 hover:text-indigo-600 transition"
            >
              Reset all filters
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {filteredHistory.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-slate-400 text-sm">No results found</p>
          <button
            onClick={() => {
              setFilterStatus("all");
              setSortBy("newest");
              setSearchQuery("");
            }}
            className="text-xs text-indigo-500 hover:text-indigo-600 mt-2 transition"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {filteredHistory.map((entry, idx) => {
            const firstItem = entry.result?.food_items?.[0];
            const cls = firstItem?.class || "Fresh";
            const colorClass = classColors[cls] || "text-white/60";

            return (
              <button
                key={entry.id || idx}
                onClick={() => onSelect(entry)}
                className="w-full text-left glass-subtle p-3 hover:bg-white/60 dark:hover:bg-slate-600/60 transition-all flex items-center gap-3 group rounded-xl"
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-lg flex-shrink-0">
                  {cls === "Fresh"
                    ? "✅"
                    : cls === "Slightly Spoiled"
                      ? "⚠️"
                      : "🚫"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 dark:text-slate-200 font-medium truncate">
                    {firstItem?.food_type || entry.filename || "Unknown"}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(entry.timestamp).toLocaleString()} &middot;{" "}
                    <span className={colorClass}>{cls}</span> &middot;{" "}
                    {firstItem?.freshness_score ?? "?"}/100
                  </p>
                </div>
                <span className="text-xs text-slate-300 dark:text-slate-500 group-hover:text-indigo-500 transition">
                  View →
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
