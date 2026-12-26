/**
 * Where every block stands in each scene. One wall of blocks tells the whole story, so all
 * formations use the same number of blocks: columns × rows = 5 slabs × side².
 */
export interface Grid {
  cols: number;
  rows: number;
  /** Blocks along one side of a stack slab. */
  side: number;
}
export const FULL: Grid = { cols: 72, rows: 90, side: 36 };
export const LITE: Grid = { cols: 44, rows: 55, side: 22 };

/** Every formation is 90 units tall or 72 wide, whatever the grid. */
export const WALL_W = 72;
export const WALL_H = 90;
export const LAYERS = 5;
export const SLAB = 58;
export const SLAB_GAP = 17;
const RELIEF = 17;
/** Block size against its cell: nearly closed in portraits, so faces stay clear; open in the stack. */
const TIGHT = 0.985;
const GAP = 0.93;

/** x, y, z, scale x, scale y, scale z for each block. */
export const STRIDE = 6;

export interface Picture {
  alpha: Uint8ClampedArray;
  depth: Uint8ClampedArray;
}

/** Block columns whose length follows the depth of the portrait. Cells outside the figure stay hidden. */
export function relief(grid: Grid, picture: Picture): Float32Array {
  const { cols, rows } = grid;
  const out = new Float32Array(cols * rows * STRIDE);
  const pitch = WALL_W / cols;
  for (let i = 0; i < cols * rows; i++) {
    const c = i % cols;
    const r = (i / cols) | 0;
    const shown = picture.alpha[i] > 95;
    const front = (picture.depth[i] / 255) * RELIEF;
    const back = -7;
    const size = shown ? pitch * TIGHT : 0;
    out.set(
      [
        (c + 0.5) * pitch - WALL_W / 2,
        WALL_H / 2 - (r + 0.5) * pitch,
        (front + back) / 2,
        size,
        size,
        shown ? front - back : 0,
      ],
      i * STRIDE,
    );
  }
  return out;
}

/** 0 to 1: how tall a block stands on its slab. Each layer of the stack has its own surface. */
export function pattern(layer: number, u: number, v: number): number {
  const box = (x0: number, y0: number, x1: number, y1: number) =>
    u >= x0 && u < x1 && v >= y0 && v < y1;
  switch (layer) {
    case 0: // Angular: a screen with a header, a side menu, fields and a button
      if (box(0.06, 0.06, 0.94, 0.15)) return 0.55;
      if (box(0.06, 0.22, 0.24, 0.94)) return 0.4;
      if (box(0.32, 0.22, 0.6, 0.32) || box(0.66, 0.22, 0.94, 0.32)) return 0.75;
      if (box(0.32, 0.4, 0.94, 0.72)) return 0.3;
      if (box(0.72, 0.8, 0.94, 0.94)) return 1;
      return 0;
    case 1: {
      // ASP.NET Core: nine services
      const a = (u * 3) % 1;
      const b = (v * 3) % 1;
      const n = ((u * 3) | 0) + ((v * 3) | 0) * 3;
      return a > 0.2 && a < 0.8 && b > 0.2 && b < 0.8
        ? [0.5, 0.9, 0.4, 0.75, 1, 0.6, 0.35, 0.7, 0.5][n]
        : 0;
    }
    case 2: {
      // Databases: rows and columns
      if (u < 0.05 || u > 0.95 || v < 0.05 || v > 0.95) return 0;
      if (v < 0.16) return 0.9;
      return ((v - 0.16) * 9) % 1 < 0.55 && ((u - 0.05) * 4.45) % 1 > 0.16 ? 0.45 : 0.06;
    }
    case 3: // ERP: two systems and the bridge between them
      if (box(0.06, 0.06, 0.4, 0.4) || box(0.6, 0.6, 0.94, 0.94)) return 0.85;
      return Math.abs(u - v) < 0.06 && u > 0.36 && u < 0.64 ? 0.5 : 0;
    default: {
      // SignalR: rings leaving one point
      const d = Math.hypot(u - 0.5, v - 0.5);
      return d > 0.52 ? 0 : d < 0.07 ? 1 : (0.5 + 0.5 * Math.cos(d * 44)) * (1 - d * 1.2);
    }
  }
}

/** Five slabs. y holds the slab level only; the height of each block is added while drawing. */
export function slabs(grid: Grid): { base: Float32Array; height: Float32Array; layer: Uint8Array } {
  const { side } = grid;
  const n = LAYERS * side * side;
  const base = new Float32Array(n * STRIDE);
  const height = new Float32Array(n);
  const layer = new Uint8Array(n);
  const pitch = SLAB / side;
  const order = scatter(n);
  for (let k = 0; k < n; k++) {
    const i = order[k];
    const l = (k / (side * side)) | 0;
    const a = k % side;
    const b = ((k / side) | 0) % side;
    layer[i] = l;
    height[i] = pattern(l, (a + 0.5) / side, (b + 0.5) / side);
    base.set(
      [
        (a + 0.5) * pitch - SLAB / 2,
        (2 - l) * SLAB_GAP,
        (b + 0.5) * pitch - SLAB / 2,
        pitch * GAP,
        1,
        pitch * GAP,
      ],
      i * STRIDE,
    );
  }
  return { base, height, layer };
}

/**
 * Keeps blocks near their old neighbours when the portrait becomes slabs: row order is kept, with
 * a small seeded shuffle so the move does not look like a sliding sheet.
 */
function scatter(n: number): Uint32Array {
  const rnd = random(7);
  const keys = Array.from({ length: n }, (_, i) => i + (rnd() - 0.5) * n * 0.16);
  return Uint32Array.from(keys.map((_, i) => i).sort((a, b) => keys[a] - keys[b]));
}

/** Small seeded generator, so every visit and every poster looks the same. */
export function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
