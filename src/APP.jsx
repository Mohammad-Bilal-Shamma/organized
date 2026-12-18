import React, { useEffect, useRef, useState } from "react";
import GridBoard from "./components/GridBoard.jsx";
import Sidebar from "./components/Sidebar.jsx";
import {
  clearPathFromGrid,
  createGrid,
  generateRandomMaze,
} from "./utils/gridHelpers.jsx";
import { runSearchAlgorithm } from "./utils/algorithms.jsx";

const ROWS = 15;
const COLS = 25;
const INITIAL_START = { row: 7, col: 4 };
const INITIAL_GOAL = { row: 7, col: 20 };

export default function App() {
  const [grid, setGrid] = useState(() =>
    createGrid(ROWS, COLS, INITIAL_START, INITIAL_GOAL)
  );
  const [startPos] = useState(INITIAL_START);
  const [goalPos] = useState(INITIAL_GOAL);

  const [selectedAlgorithm, setSelectedAlgorithm] = useState("astar");
  const [heuristic, setHeuristic] = useState("manhattan");
  const [animationSpeed, setAnimationSpeed] = useState(25);

  const [isRunning, setIsRunning] = useState(false);
  const [isMousePressed, setIsMousePressed] = useState(false);
  const [drawMode, setDrawMode] = useState("wall"); // 'wall' | 'erase'

  const [statusText, setStatusText] = useState("جاهز للبدء");
  const [pathCost, setPathCost] = useState(0);
  const [visitedCount, setVisitedCount] = useState(0);
  const [metricsHistory, setMetricsHistory] = useState([]);

  const timeoutsRef = useRef([]);

  const clearScheduledTimers = () => {
    timeoutsRef.current.forEach((id) => clearTimeout(id));
    timeoutsRef.current = [];
  };

  useEffect(() => {
    return () => clearScheduledTimers();
  }, []);

  // رسم أو إزالة الجدران عند النقر والسحب
  const handleMouseDownCell = (row, col) => {
    const cell = grid[row][col];
    if (cell.type === "start" || cell.type === "goal") return;

    const cleanedGrid = clearPathFromGrid(grid);
    const nextMode = cleanedGrid[row][col].type === "wall" ? "erase" : "wall";
    setDrawMode(nextMode);
    setIsMousePressed(true);

    const updatedGrid = cleanedGrid.map((r, rIdx) =>
      r.map((c, cIdx) => {
        if (rIdx === row && cIdx === col) {
          return {
            ...c,
            type: nextMode === "wall" ? "wall" : "empty",
          };
        }
        return c;
      })
    );

    setGrid(updatedGrid);
    setStatusText("تعديل الشبكة");
  };

  const handleMouseEnterCell = (row, col) => {
    if (!isMousePressed) return;
    const cell = grid[row][col];
    if (cell.type === "start" || cell.type === "goal") return;

    setGrid((prevGrid) =>
      prevGrid.map((r, rIdx) =>
        r.map((c, cIdx) => {
          if (rIdx === row && cIdx === col) {
            return {
              ...c,
              type: drawMode === "wall" ? "wall" : "empty",
            };
          }
          return c;
        })
      )
    );
  };

  const handleMouseUpGrid = () => {
    setIsMousePressed(false);
  };

  // تشغيل الخوارزمية وعرض الأنيميشن
  const handleRunSearch = () => {
    if (isRunning) return;
    clearScheduledTimers();

    const cleanGrid = clearPathFromGrid(grid);
    setGrid(cleanGrid);
    setIsRunning(true);
    setStatusText("جاري استكشاف الفضاء...");
    setPathCost(0);
    setVisitedCount(0);

    const result = runSearchAlgorithm(
      selectedAlgorithm,
      cleanGrid,
      startPos,
      goalPos,
      heuristic
    );

    const { visitedOrder, path, executionTime } = result;
    const foundPath = path.length > 0;
    const cost = foundPath ? Math.max(0, path.length - 1) : 0;

    // 1. تلوين العقد المزارة خطوة بخطوة
    visitedOrder.forEach((node, index) => {
      const timerId = setTimeout(() => {
        setVisitedCount(index + 1);
        setGrid((prev) =>
          prev.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              if (
                rIdx === node.row &&
                cIdx === node.col &&
                cell.type !== "start" &&
                cell.type !== "goal"
              ) {
                return { ...cell, type: "visited" };
              }
              return cell;
            })
          )
        );
      }, index * animationSpeed);

      timeoutsRef.current.push(timerId);
    });

    // 2. بعد انتهاء الاستكشاف، تلوين المسار النهائي وتحديث النتائج
    const finishDelay = visitedOrder.length * animationSpeed + 40;
    const finishTimerId = setTimeout(() => {
      if (foundPath) {
        path.forEach((node, pIdx) => {
          const pathTimer = setTimeout(() => {
            setGrid((prev) =>
              prev.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  if (
                    rIdx === node.row &&
                    cIdx === node.col &&
                    cell.type !== "start" &&
                    cell.type !== "goal"
                  ) {
                    return { ...cell, type: "path" };
                  }
                  return cell;
                })
              )
            );
          }, pIdx * Math.max(15, animationSpeed));

          timeoutsRef.current.push(pathTimer);
        });

        setPathCost(cost);
        setStatusText("تم إيجاد المسار بنجاح");
      } else {
        setPathCost(0);
        setStatusText("لم يتم العثور على مسار");
      }

      setMetricsHistory((prev) => [
        {
          algorithm: selectedAlgorithm,
          heuristic:
            selectedAlgorithm === "greedy" || selectedAlgorithm === "astar"
              ? heuristic
              : "-",
          visitedCount: visitedOrder.length,
          pathCost: cost,
          executionTime,
          foundPath,
        },
        ...prev,
      ]);

      setIsRunning(false);
    }, finishDelay);

    timeoutsRef.current.push(finishTimerId);
  };

  // مسح المسار والاستكشاف فقط
  const handleClearPath = () => {
    clearScheduledTimers();
    setIsRunning(false);
    setGrid((prev) => clearPathFromGrid(prev));
    setPathCost(0);
    setVisitedCount(0);
    setStatusText("تم مسح المسار");
  };

  // إعادة ضبط الشبكة بالكامل
  const handleResetGrid = () => {
    clearScheduledTimers();
    setIsRunning(false);
    setGrid(createGrid(ROWS, COLS, startPos, goalPos));
    setPathCost(0);
    setVisitedCount(0);
    setStatusText("تمت إعادة ضبط الشبكة");
  };

  // توليد متاهة عشوائية
  const handleGenerateMaze = () => {
    clearScheduledTimers();
    setIsRunning(false);
    const cleaned = clearPathFromGrid(grid);
    setGrid(generateRandomMaze(cleaned, 0.28));
    setPathCost(0);
    setVisitedCount(0);
    setStatusText("تم توليد متاهة جديدة");
  };

  // تصدير النتائج بصيغة JSON
  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(metricsHistory, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pathfinding-metrics.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // تصدير النتائج بصيغة CSV
  const handleExportCSV = () => {
    const headers = [
      "algorithm",
      "heuristic",
      "visitedCount",
      "pathCost",
      "executionTime_ms",
      "foundPath",
    ];
    const rows = metricsHistory.map((m) => [
      m.algorithm,
      m.heuristic,
      m.visitedCount,
      m.pathCost,
      m.executionTime.toFixed(2),
      m.foundPath,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
      "\n"
    );

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pathfinding-metrics.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 text-slate-800 p-4 md:p-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-5">
        {/* العنوان الرئيسي */}
        <header className="bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-blue-950">
              مخطط المسارات الذكي (Intelligent Pathfinding Visualizer)
            </h1>
            <p className="text-xs md:text-sm text-slate-500">
              محاكاة خوارزميات البحث في فضاء الحالات باستخدام React و Tailwind CSS
            </p>
          </div>
          <span className="self-start sm:self-auto text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1 rounded-full">
            مقرر الأنظمة الخبيرة
          </span>
        </header>

        {/* منطقة العمل الرئيسية */}
        <main className="flex flex-col lg:flex-row items-start gap-5">
          <Sidebar
            selectedAlgorithm={selectedAlgorithm}
            onChangeAlgorithm={setSelectedAlgorithm}
            heuristic={heuristic}
            onChangeHeuristic={setHeuristic}
            animationSpeed={animationSpeed}
            onChangeSpeed={setAnimationSpeed}
            isRunning={isRunning}
            onRunSearch={handleRunSearch}
            onClearPath={handleClearPath}
            onResetGrid={handleResetGrid}
            onGenerateMaze={handleGenerateMaze}
            metricsHistory={metricsHistory}
            onExportJSON={handleExportJSON}
            onExportCSV={handleExportCSV}
          />

          <GridBoard
            grid={grid}
            selectedAlgorithm={selectedAlgorithm}
            statusText={statusText}
            pathCost={pathCost}
            visitedCount={visitedCount}
            isRunning={isRunning}
            onMouseDownCell={handleMouseDownCell}
            onMouseEnterCell={handleMouseEnterCell}
            onMouseUpGrid={handleMouseUpGrid}
          />
        </main>
      </div>
    </div>
  );
}