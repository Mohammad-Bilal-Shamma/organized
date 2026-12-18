import { getNeighbors } from "./gridHelpers.jsx";
import { manhattanDistance, euclideanDistance } from "./heuristics.jsx";

// إعادة بناء المسار النهائي من الهدف إلى البداية عبر مؤشر parent
function reconstructPath(goalNode) {
  const path = [];
  let current = goalNode;

  while (current !== null) {
    path.unshift(current);
    current = current.parent;
  }

  return path;
}

// اختيار دالة الهيورستك بناءً على اسمها
function getHeuristicFunction(heuristicName) {
  if (heuristicName === "euclidean") {
    return euclideanDistance;
  }
  return manhattanDistance;
}

// 1. خوارزمية البحث بالعرض أولاً (BFS)
export function bfs(grid, startPos, goalPos) {
  const startTime = performance.now();
  const visitedOrder = [];
  const queue = [];

  const startNode = grid[startPos.row][startPos.col];
  const goalNode = grid[goalPos.row][goalPos.col];

  startNode.isVisited = true;
  queue.push(startNode);

  while (queue.length > 0) {
    const currentNode = queue.shift();

    if (currentNode.type !== "start" && currentNode.type !== "goal") {
      visitedOrder.push(currentNode);
    }

    if (currentNode.row === goalNode.row && currentNode.col === goalNode.col) {
      const executionTime = performance.now() - startTime;
      return {
        visitedOrder,
        path: reconstructPath(currentNode),
        executionTime,
      };
    }

    const neighbors = getNeighbors(grid, currentNode);
    for (const neighbor of neighbors) {
      if (!neighbor.isVisited) {
        neighbor.isVisited = true;
        neighbor.parent = currentNode;
        queue.push(neighbor);
      }
    }
  }

  return {
    visitedOrder,
    path: [],
    executionTime: performance.now() - startTime,
  };
}

// 2. خوارزمية البحث بالعمق أولاً (DFS)
export function dfs(grid, startPos, goalPos) {
  const startTime = performance.now();
  const visitedOrder = [];
  const stack = [];

  const startNode = grid[startPos.row][startPos.col];
  const goalNode = grid[goalPos.row][goalPos.col];

  stack.push(startNode);

  while (stack.length > 0) {
    const currentNode = stack.pop();

    if (currentNode.isVisited) continue;
    currentNode.isVisited = true;

    if (currentNode.type !== "start" && currentNode.type !== "goal") {
      visitedOrder.push(currentNode);
    }

    if (currentNode.row === goalNode.row && currentNode.col === goalPos.col) {
      const executionTime = performance.now() - startTime;
      return {
        visitedOrder,
        path: reconstructPath(currentNode),
        executionTime,
      };
    }

    const neighbors = getNeighbors(grid, currentNode);
    for (const neighbor of neighbors) {
      if (!neighbor.isVisited) {
        neighbor.parent = currentNode;
        stack.push(neighbor);
      }
    }
  }

  return {
    visitedOrder,
    path: [],
    executionTime: performance.now() - startTime,
  };
}

// 3. خوارزمية البحث الجشع (Greedy Best-First Search)
export function greedyBestFirst(grid, startPos, goalPos, heuristicName = "manhattan") {
  const startTime = performance.now();
  const visitedOrder = [];
  const openSet = [];
  const heuristicFn = getHeuristicFunction(heuristicName);

  const startNode = grid[startPos.row][startPos.col];
  const goalNode = grid[goalPos.row][goalPos.col];

  startNode.distance = heuristicFn(startNode, goalNode);
  openSet.push(startNode);

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.distance - b.distance);
    const currentNode = openSet.shift();

    if (currentNode.isVisited) continue;
    currentNode.isVisited = true;

    if (currentNode.type !== "start" && currentNode.type !== "goal") {
      visitedOrder.push(currentNode);
    }

    if (currentNode.row === goalNode.row && currentNode.col === goalNode.col) {
      const executionTime = performance.now() - startTime;
      return {
        visitedOrder,
        path: reconstructPath(currentNode),
        executionTime,
      };
    }

    const neighbors = getNeighbors(grid, currentNode);
    for (const neighbor of neighbors) {
      if (!neighbor.isVisited) {
        neighbor.distance = heuristicFn(neighbor, goalNode);
        neighbor.parent = currentNode;
        openSet.push(neighbor);
      }
    }
  }

  return {
    visitedOrder,
    path: [],
    executionTime: performance.now() - startTime,
  };
}

// 4. خوارزمية A* (A-Star Search)
export function aStar(grid, startPos, goalPos, heuristicName = "manhattan") {
  const startTime = performance.now();
  const visitedOrder = [];
  const openSet = [];
  const heuristicFn = getHeuristicFunction(heuristicName);

  const startNode = grid[startPos.row][startPos.col];
  const goalNode = grid[goalPos.row][goalPos.col];

  // gScore: الكلفة الفعلية من البداية، fScore: gScore + h(n)
  const gScore = new Map();
  const fScore = new Map();
  const getKey = (node) => `${node.row}-${node.col}`;

  gScore.set(getKey(startNode), 0);
  fScore.set(getKey(startNode), heuristicFn(startNode, goalNode));
  openSet.push(startNode);

  while (openSet.length > 0) {
    openSet.sort((a, b) => (fScore.get(getKey(a)) ?? Infinity) - (fScore.get(getKey(b)) ?? Infinity));
    const currentNode = openSet.shift();

    if (currentNode.isVisited) continue;
    currentNode.isVisited = true;

    if (currentNode.type !== "start" && currentNode.type !== "goal") {
      visitedOrder.push(currentNode);
    }

    if (currentNode.row === goalNode.row && currentNode.col === goalNode.col) {
      const executionTime = performance.now() - startTime;
      return {
        visitedOrder,
        path: reconstructPath(currentNode),
        executionTime,
      };
    }

    const neighbors = getNeighbors(grid, currentNode);
    for (const neighbor of neighbors) {
      if (neighbor.isVisited) continue;

      const tentativeG = (gScore.get(getKey(currentNode)) ?? Infinity) + 1;
      const neighborKey = getKey(neighbor);

      if (tentativeG < (gScore.get(neighborKey) ?? Infinity)) {
        neighbor.parent = currentNode;
        gScore.set(neighborKey, tentativeG);
        fScore.set(neighborKey, tentativeG + heuristicFn(neighbor, goalNode));

        if (!openSet.includes(neighbor)) {
          openSet.push(neighbor);
        }
      }
    }
  }

  return {
    visitedOrder,
    path: [],
    executionTime: performance.now() - startTime,
  };
}

// دالة موحدة لتشغيل الخوارزمية المختارة بسهولة من App.jsx
export function runSearchAlgorithm(algorithmName, grid, startPos, goalPos, heuristicName = "manhattan") {
  switch (algorithmName) {
    case "bfs":
      return bfs(grid, startPos, goalPos);
    case "dfs":
      return dfs(grid, startPos, goalPos);
    case "greedy":
      return greedyBestFirst(grid, startPos, goalPos, heuristicName);
    case "astar":
    default:
      return aStar(grid, startPos, goalPos, heuristicName);
  }
}