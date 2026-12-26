/**
 * The rules behind the project previews, kept free of Angular and of the browser
 * so each one can be tested on its own.
 */

/* Money: ported from SplitSmart. */

export interface Transfer {
  from: string;
  to: string;
  amount: number;
}

const cents = (value: number) => Math.round((Number(value) || 0) * 100);
const toMoney = (value: number) => Math.round(value * 100) / 100;

/**
 * Shares `amount` out by weight so the parts always add up to it exactly.
 * Paise left over from rounding go to the largest remainders, in list order.
 */
export function allocate(amount: number, weights: readonly number[]): number[] {
  if (!weights.length) return [];
  const total = cents(amount);
  const safe = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 0));
  const sum = safe.reduce((a, b) => a + b, 0);
  if (sum === 0)
    return allocate(
      amount,
      safe.map(() => 1),
    );
  const raw = safe.map((w) => (total * w) / sum);
  const parts = raw.map((r) => Math.floor(r + 1e-9));
  let left = total - parts.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, rest: r - parts[i] }))
    .filter(({ i }) => safe[i] > 0)
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (let k = 0; left > 0; k++, left--) parts[order[k % order.length].i]++;
  return parts.map((p) => p / 100);
}

/** What each person is owed (positive) or owes (negative) after an equal split of everything paid. */
export function balances(paid: Readonly<Record<string, number>>): Record<string, number> {
  const names = Object.keys(paid);
  const shares = allocate(
    names.reduce((sum, name) => sum + paid[name], 0),
    names.map(() => 1),
  );
  return Object.fromEntries(names.map((name, i) => [name, toMoney(paid[name] - shares[i])]));
}

/** The few transfers that clear every balance: largest debt against largest credit, until none is left. */
export function settle(balance: Readonly<Record<string, number>>): Transfer[] {
  const people = Object.entries(balance).map(([name, amount]) => ({ name, amount }));
  const debtors = people.filter((p) => p.amount < -0.009).sort((a, b) => a.amount - b.amount);
  const creditors = people.filter((p) => p.amount > 0.009).sort((a, b) => b.amount - a.amount);
  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(-debtor.amount, creditor.amount);
    transfers.push({ from: debtor.name, to: creditor.name, amount: toMoney(amount) });
    debtor.amount += amount;
    creditor.amount -= amount;
    if (Math.abs(debtor.amount) < 0.009) i++;
    if (creditor.amount < 0.009) j++;
  }
  return transfers;
}

/* Messages: a retry may deliver the same one twice, so the receiver keeps the first copy only. */

export function receive<T extends { id: number }>(inbox: readonly T[], message: T): T[] {
  return inbox.some((m) => m.id === message.id) ? [...inbox] : [...inbox, message];
}

/* Time. */

/** 195 becomes "3 h 15 min". */
export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/* 2048: ported from Game Hub. The board is 16 cells, row by row. */

export type Direction = 'up' | 'down' | 'left' | 'right';

export const SIZE = 4;

export interface Tile {
  id: number;
  value: number;
  cell: number;
  /** Merged into another tile: slides under it, then leaves the board. */
  gone?: boolean;
}

/** `from` lists, for every tile left in the line, which of the original tiles (gaps skipped) made it. */
export function mergeLine(line: readonly number[]): {
  line: number[];
  score: number;
  from: number[][];
} {
  const compacted = line.filter((value) => value > 0);
  const merged: number[] = [];
  const from: number[][] = [];
  let score = 0;
  for (let i = 0; i < compacted.length; i++) {
    if (compacted[i] === compacted[i + 1]) {
      merged.push(compacted[i] * 2);
      from.push([i, i + 1]);
      score += compacted[i] * 2;
      i++;
    } else {
      merged.push(compacted[i]);
      from.push([i]);
    }
  }
  while (merged.length < line.length) merged.push(0);
  return { line: merged, score, from };
}

/** The cells of one line, starting at the edge the tiles move towards. */
function lineCells(line: number, direction: Direction): number[] {
  return Array.from({ length: SIZE }, (_, i) => {
    const step = direction === 'left' || direction === 'up' ? i : SIZE - 1 - i;
    return direction === 'left' || direction === 'right' ? line * SIZE + step : step * SIZE + line;
  });
}

export function toBoard(tiles: readonly Tile[]): number[] {
  const board = Array<number>(SIZE * SIZE).fill(0);
  for (const tile of tiles) if (!tile.gone) board[tile.cell] = tile.value;
  return board;
}

export function moveTiles(
  tiles: readonly Tile[],
  direction: Direction,
): { tiles: Tile[]; score: number; moved: boolean } {
  const live = tiles.filter((t) => !t.gone);
  const next: Tile[] = [];
  let score = 0;
  for (let l = 0; l < SIZE; l++) {
    const cells = lineCells(l, direction);
    const inLine = cells.flatMap((cell) => live.find((t) => t.cell === cell) ?? []);
    const merged = mergeLine(cells.map((cell) => live.find((t) => t.cell === cell)?.value ?? 0));
    score += merged.score;
    merged.from.forEach(([first, second], i) => {
      next.push({ id: inLine[first].id, value: merged.line[i], cell: cells[i] });
      if (second !== undefined) next.push({ ...inLine[second], cell: cells[i], gone: true });
    });
  }
  const moved = next.some((t) => t.gone || live.find((o) => o.id === t.id)?.cell !== t.cell);
  return { tiles: next, score, moved };
}

/** Adds a 2 (nine times in ten) or a 4 to a random empty cell. */
export function spawnTile(tiles: readonly Tile[], id: number, random: () => number): Tile[] {
  const empty = toBoard(tiles).flatMap((value, cell) => (value ? [] : [cell]));
  if (!empty.length) return [...tiles];
  const cell = empty[Math.floor(random() * empty.length)];
  return [...tiles, { id, cell, value: random() < 0.9 ? 2 : 4 }];
}

export function hasMoves(board: readonly number[]): boolean {
  return board.some(
    (value, i) =>
      value === 0 ||
      (i % SIZE < SIZE - 1 && value === board[i + 1]) ||
      (i + SIZE < board.length && value === board[i + SIZE]),
  );
}
