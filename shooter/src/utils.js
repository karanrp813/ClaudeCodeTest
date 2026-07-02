export const LOGICAL_W = 800;
export const LOGICAL_H = 600;

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const randRange = (min, max) => min + Math.random() * (max - min);
export const randInt = (min, max) => Math.floor(randRange(min, max + 1));
export const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
export const angleBetween = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function randomEdgePosition(W = LOGICAL_W, H = LOGICAL_H, margin = 30) {
  const edge = randInt(0, 3);
  switch (edge) {
    case 0: return { x: randRange(0, W), y: -margin };
    case 1: return { x: W + margin, y: randRange(0, H) };
    case 2: return { x: randRange(0, W), y: H + margin };
    default: return { x: -margin, y: randRange(0, H) };
  }
}
