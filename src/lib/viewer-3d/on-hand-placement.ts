export interface HandPoint {
  x: number;
  y: number;
}

export interface HandPlacement {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export function toCanvasPoint(clientX: number, clientY: number, left: number, top: number): HandPoint {
  return { x: clientX - left, y: clientY - top };
}

export function moveHandPlacement(
  start: HandPoint,
  current: HandPoint,
  initial: HandPlacement,
  width: number,
  height: number,
): HandPlacement {
  if (!width || !height) return initial;
  return {
    ...initial,
    x: Math.max(0.05, Math.min(0.95, initial.x + (current.x - start.x) / width)),
    y: Math.max(0.05, Math.min(0.95, initial.y + (current.y - start.y) / height)),
  };
}

export function transformHandPlacement(
  initial: HandPlacement,
  startDistance: number,
  currentDistance: number,
  startAngle: number,
  currentAngle: number,
): HandPlacement {
  return {
    ...initial,
    scale: Math.max(0.65, Math.min(1.8, initial.scale * currentDistance / Math.max(1, startDistance))),
    rotation: initial.rotation + currentAngle - startAngle,
  };
}
