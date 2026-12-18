// إنشاء شبكة ابتدائية بأبعاد محددة وتعيين البداية والهدف
export function createGrid(rows = 15, cols = 25, startPos = { row: 7, col: 4 }, goalPos = { row: 7, col: 20 }) {
  const grid = [];

  for (let row = 0; row < rows; row++) {
    const currentRow = [];
    for (let col = 0; col < cols; col++) {
      let type = "empty";
      if (row === startPos.row && col === startPos.col) {
        type = "start";
      } else if (row === goalPos.row && col === goalPos.col) {
        type = "goal";
      }

      currentRow.push({
        row,
        col,
        type, // 'empty' | 'wall' | 'start' | 'goal' | 'visited' | 'path'
        isVisited: false,
        distance: Infinity,
        parent: null,
      });
    }
    grid.push(currentRow);
  }

  return grid;
}

// إرجاع الجيران المسموح التحرك إليهم (أعلى، أسفل، يمين، يسار) دون عبور الجدران
export function getNeighbors(grid, node) {
  const neighbors = [];
  const rows = grid.length;
  const cols = grid[0].length;
  const { row, col } = node;

  const directions = [
    { r: -1, c: 0 }, // أعلى
    { r: 1, c: 0 },  // أسفل
    { r: 0, c: -1 }, // يسار
    { r: 0, c: 1 },  // يمين
  ];

  for (const dir of directions) {
    const nextRow = row + dir.r;
    const nextCol = col + dir.c;

    if (nextRow >= 0 && nextRow < rows && nextCol >= 0 && nextCol < cols) {
      const neighbor = grid[nextRow][nextCol];
      if (neighbor.type !== "wall") {
        neighbors.push(neighbor);
      }
    }
  }

  return neighbors;
}

// مسح الخلايا المزارة والمسار السابق مع الحفاظ على الجدران والبداية والهدف
export function clearPathFromGrid(grid) {
  return grid.map((row) =>
    row.map((cell) => ({
      ...cell,
      type: cell.type === "visited" || cell.type === "path" ? "empty" : cell.type,
      isVisited: false,
      distance: Infinity,
      parent: null,
    }))
  );
}

// توليد متاهة عشوائية بسيطة لاختبار الخوارزميات مع الحفاظ على البداية والهدف
export function generateRandomMaze(grid, wallDensity = 0.28) {
  return grid.map((row) =>
    row.map((cell) => {
      if (cell.type === "start" || cell.type === "goal") {
        return { ...cell, isVisited: false, distance: Infinity, parent: null };
      }

      const isWall = Math.random() < wallDensity;
      return {
        ...cell,
        type: isWall ? "wall" : "empty",
        isVisited: false,
        distance: Infinity,
        parent: null,
      };
    })
  );
}