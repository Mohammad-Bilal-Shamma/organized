import React from "react";

const ALGORITHM_LABELS = {
  bfs: "BFS (Breadth-First Search)",
  dfs: "DFS (Depth-First Search)",
  greedy: "Greedy Best-First Search",
  astar: "A* Search",
};

function getCellStyle(type) {
  switch (type) {
    case "start":
      return "bg-emerald-600 text-white font-bold";
    case "goal":
      return "bg-rose-600 text-white font-bold";
    case "wall":
      return "bg-slate-800";
    case "visited":
      return "bg-sky-300/80";
    case "path":
      return "bg-amber-400";
    default:
      return "bg-white hover:bg-slate-100";
  }
}

export default function GridBoard({
  grid,
  selectedAlgorithm,
  statusText,
  pathCost,
  visitedCount,
  isRunning,
  onMouseDownCell,
  onMouseEnterCell,
  onMouseUpGrid,
}) {
  const colsCount = grid[0]?.length || 25;

  return (
    <div
      onMouseUp={onMouseUpGrid}
      onMouseLeave={onMouseUpGrid}
      className="flex-1 flex flex-col gap-4 select-none"
    >
      {/* شريط الحالة العلوي */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">الخوارزمية:</span>
          <span className="font-semibold text-blue-800">
            {ALGORITHM_LABELS[selectedAlgorithm] || selectedAlgorithm}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-500">الحالة:</span>
          <span className="font-semibold text-slate-800">{statusText}</span>
        </div>

        <div className="flex items-center gap-4">
          <div>
            <span className="text-slate-500">كلفة المسار: </span>
            <span className="font-bold text-amber-600">{pathCost}</span>
          </div>
          <div>
            <span className="text-slate-500">العقد المزارة: </span>
            <span className="font-bold text-sky-700">{visitedCount}</span>
          </div>
        </div>
      </div>

      {/* الشبكة التفاعلية */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm overflow-auto flex items-center justify-center">
        <div
          className="grid border border-slate-300 bg-slate-200"
          style={{
            gridTemplateColumns: `repeat(${colsCount}, minmax(22px, 1fr))`,
            gap: "1px",
          }}
        >
          {grid.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              const label =
                cell.type === "start" ? "S" : cell.type === "goal" ? "G" : "";

              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  onMouseDown={() => !isRunning && onMouseDownCell(rIdx, cIdx)}
                  onMouseEnter={() => !isRunning && onMouseEnterCell(rIdx, cIdx)}
                  className={`w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-xs transition-colors duration-100 cursor-pointer ${getCellStyle(
                    cell.type
                  )}`}
                  title={`(${rIdx}, ${cIdx}) - ${cell.type}`}
                >
                  {label}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}