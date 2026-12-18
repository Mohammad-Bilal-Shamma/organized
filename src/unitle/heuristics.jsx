// حساب مسافة مانهاتن (مناسبة للحركة الأفقية والعمودية فقط)
export function manhattanDistance(nodeA, nodeB) {
  return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

// حساب المسافة الإقليدية (مسافة الخط المستقيم)
export function euclideanDistance(nodeA, nodeB) {
  const rowDiff = nodeA.row - nodeB.row;
  const colDiff = nodeA.col - nodeB.col;
  return Math.sqrt(rowDiff * rowDiff + colDiff * colDiff);
}