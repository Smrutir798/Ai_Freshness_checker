import { useState, useEffect, useMemo } from "react";
import {
  FiTrash2,
  FiCheck,
  FiClock,
  FiX,
  FiTrendingDown,
  FiAward,
} from "react-icons/fi";

const STATUS_CONSUMED = "consumed";
const STATUS_WASTED = "wasted";
const STATUS_TRACKING = "tracking";

export default function WasteTracker({ history, onClose }) {
  const [trackedItems, setTrackedItems] = useState(() => {
    const saved = localStorage.getItem("wasteTracker");
    return saved ? JSON.parse(saved) : {};
  });

  // Save to localStorage whenever tracked items change
  useEffect(() => {
    localStorage.setItem("wasteTracker", JSON.stringify(trackedItems));
  }, [trackedItems]);

  const updateStatus = (id, status) => {
    setTrackedItems((prev) => ({
      ...prev,
      [id]: { status, updatedAt: new Date().toISOString() },
    }));
  };

  const stats = useMemo(() => {
    const entries = Object.values(trackedItems);
    const consumed = entries.filter((e) => e.status === STATUS_CONSUMED).length;
    const wasted = entries.filter((e) => e.status === STATUS_WASTED).length;
    const total = consumed + wasted;
    const wasteRate = total > 0 ? Math.round((wasted / total) * 100) : 0;
    const saveRate = total > 0 ? Math.round((consumed / total) * 100) : 0;

    return { consumed, wasted, total, wasteRate, saveRate };
  }, [trackedItems]);

  // Get items that haven't been marked yet or are still tracking
  const pendingItems = useMemo(() => {
    return history.filter((entry) => {
      const tracked = trackedItems[entry.id];
      return !tracked || tracked.status === STATUS_TRACKING;
    });
  }, [history, trackedItems]);

  // Get marked items for history view
  const markedItems = useMemo(() => {
    return history
      .filter((entry) => {
        const tracked = trackedItems[entry.id];
        return (
          tracked &&
          (tracked.status === STATUS_CONSUMED ||
            tracked.status === STATUS_WASTED)
        );
      })
      .map((entry) => ({
        ...entry,
        trackStatus: trackedItems[entry.id],
      }))
      .sort(
        (a, b) =>
          new Date(b.trackStatus.updatedAt) - new Date(a.trackStatus.updatedAt)
      );
  }, [history, trackedItems]);

  return (
    <div className="glass p-6 fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-slate-800 dark:text-slate-100 font-semibold flex items-center gap-2">
          <FiTrendingDown size={16} className="text-green-500" />
          Food Waste Tracker
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
        >
          <FiX size={16} />
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="glass-subtle p-3 text-center">
          <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center mx-auto mb-2">
            <FiCheck size={16} />
          </div>
          <p className="text-lg font-bold text-slate-700 dark:text-slate-200">
            {stats.consumed}
          </p>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">
            Consumed
          </p>
        </div>
        <div className="glass-subtle p-3 text-center">
          <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-2">
            <FiTrash2 size={16} />
          </div>
          <p className="text-lg font-bold text-slate-700 dark:text-slate-200">
            {stats.wasted}
          </p>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">
            Wasted
          </p>
        </div>
        <div className="glass-subtle p-3 text-center">
          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-2">
            <FiAward size={16} />
          </div>
          <p className="text-lg font-bold text-slate-700 dark:text-slate-200">
            {stats.saveRate}%
          </p>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">
            Save Rate
          </p>
        </div>
      </div>

      {/* Waste Rate Bar */}
      {stats.total > 0 && (
        <div className="glass-subtle p-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Food Utilization
            </span>
            <span className="text-xs text-slate-400">
              {stats.consumed} consumed / {stats.wasted} wasted
            </span>
          </div>
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-green-500 transition-all duration-500"
              style={{
                width: `${stats.saveRate}%`,
              }}
            />
            <div
              className="h-full bg-red-500 transition-all duration-500"
              style={{
                width: `${stats.wasteRate}%`,
              }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-green-500">
              ✅ {stats.saveRate}% saved
            </span>
            <span className="text-[10px] text-red-500">
              🚫 {stats.wasteRate}% wasted
            </span>
          </div>
        </div>
      )}

      {/* Pending Items */}
      {pendingItems.length > 0 && (
        <div className="mb-6">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-3 flex items-center gap-1">
            <FiClock size={12} />
            Pending Items ({pendingItems.length})
          </p>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {pendingItems.map((entry) => {
              const item = entry.result?.food_items?.[0];
              const foodType = item?.food_type || "Unknown";
              const shelfLife = item?.estimated_remaining_shelf_life || "N/A";

              return (
                <div
                  key={entry.id}
                  className="glass-subtle p-3 flex items-center justify-between rounded-xl"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                      {foodType}
                    </p>
                    <p className="text-xs text-slate-400">
                      Shelf life: {shelfLife}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <button
                      onClick={() => updateStatus(entry.id, STATUS_CONSUMED)}
                      className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition"
                      title="Mark as consumed"
                    >
                      <FiCheck size={14} />
                    </button>
                    <button
                      onClick={() => updateStatus(entry.id, STATUS_WASTED)}
                      className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition"
                      title="Mark as wasted"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Marked Items History */}
      {markedItems.length > 0 && (
        <div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-3">
            Recent Activity
          </p>
          <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
            {markedItems.slice(0, 10).map((entry) => {
              const item = entry.result?.food_items?.[0];
              const foodType = item?.food_type || "Unknown";
              const isConsumed =
                entry.trackStatus.status === STATUS_CONSUMED;

              return (
                <div
                  key={entry.id}
                  className="glass-subtle p-2 flex items-center gap-3 rounded-lg"
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                      isConsumed
                        ? "bg-green-100 dark:bg-green-900/30 text-green-600"
                        : "bg-red-100 dark:bg-red-900/30 text-red-600"
                    }`}
                  >
                    {isConsumed ? "✅" : "🚫"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-700 dark:text-slate-200 truncate">
                      {foodType}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {isConsumed ? "Consumed" : "Wasted"} •{" "}
                      {new Date(entry.trackStatus.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => updateStatus(entry.id, STATUS_TRACKING)}
                    className="text-xs text-slate-400 hover:text-indigo-500 transition"
                    title="Undo"
                  >
                    Undo
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {pendingItems.length === 0 && markedItems.length === 0 && (
        <div className="text-center py-6">
          <p className="text-4xl mb-3">🎉</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            All caught up! Scan more food to track.
          </p>
        </div>
      )}
    </div>
  );
}
