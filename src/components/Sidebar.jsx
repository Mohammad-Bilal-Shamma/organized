import React from "react";

const LEGEND_ITEMS = [
  { label: "نقطة البداية (Start)", colorClass: "bg-emerald-600 text-white", symbol: "S" },
  { label: "نقطة الهدف (Goal)", colorClass: "bg-rose-600 text-white", symbol: "G" },
  { label: "جدار / عائق (Wall)", colorClass: "bg-slate-800", symbol: "" },
  { label: "عقدة مزارة (Visited)", colorClass: "bg-sky-300/80", symbol: "" },
  { label: "المسار النهائي (Path)", colorClass: "bg-amber-400", symbol: "" },
  { label: "خلية فارغة (Empty)", colorClass: "bg-white border border-slate-300", symbol: "" },
];

export default function Sidebar({
  selectedAlgorithm,
  onChangeAlgorithm,
  heuristic,
  onChangeHeuristic,
  animationSpeed,
  onChangeSpeed,
  isRunning,
  onRunSearch,
  onClearPath,
  onResetGrid,
  onGenerateMaze,
  metricsHistory,
  onExportJSON,
  onExportCSV,
}) {
  const usesHeuristic = selectedAlgorithm === "greedy" || selectedAlgorithm === "astar";

  return (
    <aside className="w-full lg:w-80 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-5">
      {/* اختيار الخوارزمية */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="algo-select" className="text-sm font-bold text-slate-800">
          اختر الخوارزمية (Algorithm)
        </label>
        <select
          id="algo-select"
          value={selectedAlgorithm}
          disabled={isRunning}
          onChange={(e) => onChangeAlgorithm(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
        >
          <option value="bfs">BFS (Breadth-First)</option>
          <option value="dfs">DFS (Depth-First)</option>
          <option value="greedy">Greedy Best-First</option>
          <option value="astar">A* Search</option>
        </select>
      </div>

      {/* اختيار دالة الهيورستك */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="heuristic-select" className="text-sm font-bold text-slate-800">
          دالة الهيورستك (Heuristic)
        </label>
        <select
          id="heuristic-select"
          value={heuristic}
          disabled={isRunning || !usesHeuristic}
          onChange={(e) => onChangeHeuristic(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <option value="manhattan">Manhattan Distance</option>
          <option value="euclidean">Euclidean Distance</option>
        </select>
        {!usesHeuristic && (
          <span className="text-xs text-slate-400">
            تُستخدم مع Greedy و A* فقط.
          </span>
        )}
      </div>

      {/* أزرار التحكم */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={isRunning}
          onClick={onRunSearch}
          className="col-span-2 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition cursor-pointer disabled:cursor-not-allowed"
        >
          {isRunning ? "جاري البحث..." : "تشغيل البحث (Run Search)"}
        </button>

        <button
          type="button"
          disabled={isRunning}
          onClick={onClearPath}
          className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-medium py-2 px-3 rounded-lg text-xs transition cursor-pointer"
        >
          مسح المسار
        </button>

        <button
          type="button"
          disabled={isRunning}
          onClick={onResetGrid}
          className="bg-slate-600 hover:bg-slate-700 disabled:opacity-50 text-white font-medium py-2 px-3 rounded-lg text-xs transition cursor-pointer"
        >
          إعادة ضبط الشبكة
        </button>

        <button
          type="button"
          disabled={isRunning}
          onClick={onGenerateMaze}
          className="col-span-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-medium py-2 px-3 rounded-lg text-xs transition cursor-pointer"
        >
          توليد متاهة (Generate Maze)
        </button>
      </div>

      {/* سرعة الأنيميشن */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>سرعة الأنيميشن</span>
          <span>{animationSpeed} ms</span>
        </div>
        <input
          type="range"
          min="5"
          max="120"
          step="5"
          disabled={isRunning}
          value={animationSpeed}
          onChange={(e) => onChangeSpeed(Number(e.target.value))}
          className="w-full accent-blue-700 cursor-pointer"
        />
      </div>

      {/* مفتاح الألوان */}
      <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
        <h3 className="text-xs font-bold text-slate-700">مفتاح الألوان (Legend)</h3>
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span
                className={`w-4 h-4 rounded-sm flex items-center justify-center text-[10px] shrink-0 ${item.colorClass}`}
              >
                {item.symbol}
              </span>
              <span className="truncate">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* جدول المقارنة والتصدير */}
      <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700">المقارنة والنتائج</h3>
          <span className="text-[11px] text-slate-400">{metricsHistory.length} تشغيل</span>
        </div>

        <div className="max-h-44 overflow-auto border border-slate-200 rounded-lg">
          <table className="w-full text-[11px] text-right border-collapse">
            <thead className="bg-slate-100 text-slate-700 sticky top-0">
              <tr>
                <th className="p-1.5 border-b border-slate-200">الخوارزمية</th>
                <th className="p-1.5 border-b border-slate-200">مزارة</th>
                <th className="p-1.5 border-b border-slate-200">الكلفة</th>
                <th className="p-1.5 border-b border-slate-200">الزمن</th>
              </tr>
            </thead>
            <tbody>
              {metricsHistory.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-3 text-center text-slate-400">
                    لا توجد نتائج بعد
                  </td>
                </tr>
              ) : (
                metricsHistory.map((item, idx) => (
                  <tr key={idx} className="odd:bg-white even:bg-slate-50">
                    <td className="p-1.5 border-b border-slate-100 font-semibold text-blue-900 uppercase">
                      {item.algorithm}
                    </td>
                    <td className="p-1.5 border-b border-slate-100">{item.visitedCount}</td>
                    <td className="p-1.5 border-b border-slate-100">{item.pathCost}</td>
                    <td className="p-1.5 border-b border-slate-100">
                      {item.executionTime.toFixed(1)}ms
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={metricsHistory.length === 0}
            onClick={onExportJSON}
            className="flex-1 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 border border-slate-300 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer"
          >
            تصدير JSON
          </button>
          <button
            type="button"
            disabled={metricsHistory.length === 0}
            onClick={onExportCSV}
            className="flex-1 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 border border-slate-300 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer"
          >
            تصدير CSV
          </button>
        </div>
      </div>
    </aside>
  );
}نعم