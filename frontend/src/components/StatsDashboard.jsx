import { useMemo } from "react";
import {
  FiTrendingUp,
  FiPieChart,
  FiActivity,
  FiTarget,
  FiAward,
  FiAlertTriangle,
  FiX,
} from "react-icons/fi";

export default function StatsDashboard({ history, onClose }) {
  const stats = useMemo(() => {
    if (!history || history.length === 0) {
      return null;
    }

    const items = history
      .map((h) => h.result?.food_items?.[0])
      .filter(Boolean);

    const total = items.length;
    const fresh = items.filter((i) => i.class === "Fresh").length;
    const slightlySpoiled = items.filter(
      (i) => i.class === "Slightly Spoiled"
    ).length;
    const spoiled = items.filter((i) => i.class === "Spoiled").length;
    const avgFreshness =
      total > 0
        ? Math.round(
            items.reduce((acc, i) => acc + (i.freshness_score || 0), 0) / total
          )
        : 0;
    const avgConfidence =
      total > 0
        ? Math.round(
            items.reduce((acc, i) => acc + (i.confidence || 0), 0) / total
          )
        : 0;

    // Food categories
    const categories = {};
    items.forEach((item) => {
      const type = item.food_type || "Unknown";
      categories[type] = (categories[type] || 0) + 1;
    });

    const topCategories = Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Weekly trend (last 7 days)
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = history.filter(
      (h) => new Date(h.timestamp) >= weekAgo
    ).length;

    return {
      total,
      fresh,
      slightlySpoiled,
      spoiled,
      avgFreshness,
      avgConfidence,
      topCategories,
      thisWeek,
      freshPercent: total > 0 ? Math.round((fresh / total) * 100) : 0,
      spoiledPercent: total > 0 ? Math.round((spoiled / total) * 100) : 0,
    };
  }, [history]);

  if (!stats) {
    return (
      <div className="glass p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-slate-800 dark:text-slate-100 font-semibold flex items-center gap-2">
            <FiPieChart size={16} className="text-indigo-500" />
            Statistics Dashboard
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
          >
            <FiX size={16} />
          </button>
        </div>
        <p className="text-slate-400 text-sm text-center py-6">
          No data yet. Analyze some food to see statistics.
        </p>
      </div>
    );
  }

  return (
    <div className="glass p-6 fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-800 dark:text-slate-100 font-semibold flex items-center gap-2">
          <FiPieChart size={16} className="text-indigo-500" />
          Statistics Dashboard
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
        >
          <FiX size={16} />
        </button>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard
          icon={FiActivity}
          label="Total Scans"
          value={stats.total}
          color="indigo"
        />
        <StatCard
          icon={FiTarget}
          label="Avg Freshness"
          value={`${stats.avgFreshness}%`}
          color="emerald"
        />
        <StatCard
          icon={FiTrendingUp}
          label="This Week"
          value={stats.thisWeek}
          color="blue"
        />
        <StatCard
          icon={FiAward}
          label="AI Confidence"
          value={`${stats.avgConfidence}%`}
          color="purple"
        />
      </div>

      {/* Freshness Distribution */}
      <div className="glass-subtle p-4 mb-4">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-3">
          Freshness Distribution
        </p>
        <div className="space-y-3">
          <DistributionBar
            label="Fresh"
            count={stats.fresh}
            total={stats.total}
            color="bg-emerald-500"
            emoji="✅"
          />
          <DistributionBar
            label="Slightly Spoiled"
            count={stats.slightlySpoiled}
            total={stats.total}
            color="bg-amber-500"
            emoji="⚠️"
          />
          <DistributionBar
            label="Spoiled"
            count={stats.spoiled}
            total={stats.total}
            color="bg-red-500"
            emoji="🚫"
          />
        </div>
      </div>

      {/* Visual Pie Chart */}
      <div className="glass-subtle p-4 mb-4">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-3">
          Quality Overview
        </p>
        <div className="flex items-center justify-center gap-8">
          <div className="relative">
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="currentColor"
                strokeWidth="20"
                className="text-slate-200 dark:text-slate-700"
              />
              {/* Fresh segment */}
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#10b981"
                strokeWidth="20"
                strokeDasharray={`${stats.freshPercent * 3.14} 314`}
                strokeDashoffset="0"
                transform="rotate(-90 60 60)"
                className="transition-all duration-1000"
              />
              {/* Spoiled segment */}
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#ef4444"
                strokeWidth="20"
                strokeDasharray={`${stats.spoiledPercent * 3.14} 314`}
                strokeDashoffset={`${-stats.freshPercent * 3.14}`}
                transform="rotate(-90 60 60)"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-700 dark:text-slate-200">
                  {stats.freshPercent}%
                </p>
                <p className="text-xs text-slate-400">Fresh</p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-sm text-slate-600 dark:text-slate-300">
                Fresh ({stats.fresh})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-sm text-slate-600 dark:text-slate-300">
                Slightly Spoiled ({stats.slightlySpoiled})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-sm text-slate-600 dark:text-slate-300">
                Spoiled ({stats.spoiled})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Categories */}
      {stats.topCategories.length > 0 && (
        <div className="glass-subtle p-4">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-3">
            Most Scanned Foods
          </p>
          <div className="space-y-2">
            {stats.topCategories.map(([name, count], idx) => (
              <div
                key={name}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-white/50 dark:hover:bg-slate-600/50 transition"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : "📌"}
                  </span>
                  <span className="text-sm text-slate-700 dark:text-slate-200 font-medium">
                    {name}
                  </span>
                </div>
                <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full">
                  {count} scan{count > 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const colorClasses = {
    indigo: "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400",
    emerald: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
    blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    purple: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
    amber: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
    red: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  };

  return (
    <div className="glass-subtle p-3 text-center">
      <div
        className={`w-8 h-8 rounded-lg ${colorClasses[color]} flex items-center justify-center mx-auto mb-2`}
      >
        <Icon size={16} />
      </div>
      <p className="text-lg font-bold text-slate-700 dark:text-slate-200">{value}</p>
      <p className="text-[10px] text-slate-400 uppercase tracking-wider">{label}</p>
    </div>
  );
}

function DistributionBar({ label, count, total, color, emoji }) {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-1">
          <span>{emoji}</span> {label}
        </span>
        <span className="text-xs text-slate-400">
          {count} ({percent}%)
        </span>
      </div>
      <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-1000`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
