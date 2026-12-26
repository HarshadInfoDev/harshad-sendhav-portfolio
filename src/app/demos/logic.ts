/**
 * The rules behind the project previews, kept free of Angular and of the browser
 * so each one can be tested on its own.
 */

/* Money. Everything is counted in whole paise, so nothing is lost to rounding. */

export interface Transfer {
  from: string;
  to: string;
  amount: number;
}

/** What each person is owed (positive) or owes (negative) after an equal split of everything paid. */
export function balances(paid: Readonly<Record<string, number>>): Record<string, number> {
  const people = Object.entries(paid).map(
    ([name, rupees]) => [name, Math.round(rupees * 100)] as const,
  );
  const pot = people.reduce((sum, [, paise]) => sum + paise, 0);
  // Person n pays the pot's running total up to n, minus what the people before have covered.
  const upTo = (n: number) => Math.round((pot * n) / people.length);
  return Object.fromEntries(
    people.map(([name, paise], n) => [name, (paise - (upTo(n + 1) - upTo(n))) / 100]),
  );
}

/** Lets whoever owes most pay whoever is owed most, again and again, until everyone is even. */
export function settle(balance: Readonly<Record<string, number>>): Transfer[] {
  const open = new Map(
    Object.entries(balance).map(([name, rupees]) => [name, Math.round(rupees * 100)]),
  );
  const transfers: Transfer[] = [];
  for (;;) {
    const ranked = [...open].sort((x, y) => x[1] - y[1]);
    const [from, debt] = ranked[0] ?? ['', 0];
    const [to, credit] = ranked.at(-1) ?? ['', 0];
    const paise = Math.min(-debt, credit);
    if (paise <= 0) return transfers;
    open.set(from, debt + paise);
    open.set(to, credit - paise);
    transfers.push({ from, to, amount: paise / 100 });
  }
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

/* 2048, played with tiles that keep their identity so the page can slide them. */

export type Direction = 'up' | 'down' | 'left' | 'right';

export const SIZE = 4;

export interface Tile {
  id: number;
  value: number;
  cell: number;
  /** Merged into another tile: slides under it, then leaves the board. */
  gone?: boolean;
}

/** For each direction: how a cell maps to its line and its distance from the edge, and back. */
const AXES: Record<
  Direction,
  {
    line: (c: number) => number;
    depth: (c: number) => number;
    cell: (l: number, d: number) => number;
  }
> = {
  left: { line: (c) => c >> 2, depth: (c) => c & 3, cell: (l, d) => l * 4 + d },
  right: { line: (c) => c >> 2, depth: (c) => 3 - (c & 3), cell: (l, d) => l * 4 + 3 - d },
  up: { line: (c) => c & 3, depth: (c) => c >> 2, cell: (l, d) => d * 4 + l },
  down: { line: (c) => c & 3, depth: (c) => 3 - (c >> 2), cell: (l, d) => (3 - d) * 4 + l },
};

export function toBoard(tiles: readonly Tile[]): number[] {
  const board = Array<number>(SIZE * SIZE).fill(0);
  for (const tile of tiles) if (!tile.gone) board[tile.cell] = tile.value;
  return board;
}

/** Tiles nearest the edge go first. Each lands on the last one of its line and may merge with it once. */
export function moveTiles(
  tiles: readonly Tile[],
  direction: Direction,
): { tiles: Tile[]; score: number; moved: boolean } {
  const axis = AXES[direction];
  const landed: (Tile & { fresh: boolean })[][] = Array.from({ length: SIZE }, () => []);
  const absorbed: Tile[] = [];
  let score = 0;
  let moved = false;
  const queue = tiles
    .filter((t) => !t.gone)
    .sort((a, b) => axis.depth(a.cell) - axis.depth(b.cell));
  for (const tile of queue) {
    const lane = landed[axis.line(tile.cell)];
    const last = lane.at(-1);
    if (last?.fresh && last.value === tile.value) {
      last.value *= 2;
      last.fresh = false;
      score += last.value;
      moved = true;
      absorbed.push({ ...tile, cell: last.cell, gone: true });
    } else {
      const cell = axis.cell(axis.line(tile.cell), lane.length);
      moved ||= cell !== tile.cell;
      lane.push({ id: tile.id, value: tile.value, cell, fresh: true });
    }
  }
  return {
    tiles: [...landed.flat().map(({ id, value, cell }) => ({ id, value, cell })), ...absorbed],
    score,
    moved,
  };
}

/** Adds a 2 (nine times in ten) or a 4 to a random empty cell. */
export function spawnTile(tiles: readonly Tile[], id: number, random: () => number): Tile[] {
  const board = toBoard(tiles);
  const free = [...board.keys()].filter((cell) => !board[cell]);
  if (!free.length) return [...tiles];
  const cell = free[Math.floor(random() * free.length)];
  return [...tiles, { id, cell, value: random() < 0.9 ? 2 : 4 }];
}

/** A full board still has a move if any direction changes it. */
export function hasMoves(board: readonly number[]): boolean {
  if (board.includes(0)) return true;
  const tiles = board.map((value, cell) => ({ id: cell, value, cell }));
  return moveTiles(tiles, 'left').moved || moveTiles(tiles, 'up').moved;
}
