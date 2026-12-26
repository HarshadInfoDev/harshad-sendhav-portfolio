import {
  balances,
  Direction,
  duration,
  hasMoves,
  moveTiles,
  receive,
  settle,
  spawnTile,
  Tile,
  toBoard,
} from './logic';

const toTiles = (board: number[]): Tile[] =>
  board.flatMap((value, cell) => (value ? [{ id: cell + 1, value, cell }] : []));
const move = (board: number[], direction: Direction) => {
  const result = moveTiles(toTiles(board), direction);
  return { ...result, board: toBoard(result.tiles) };
};

describe('balances', () => {
  it('always add up to zero, to the paisa', () => {
    for (let paid = 0.01; paid < 30; paid += 0.37) {
      const all = Object.values(balances({ a: paid, b: 0, c: 1, d: 0 }));
      expect(all.reduce((sum, x) => sum + Math.round(x * 100), 0)).toBe(0);
    }
    expect(balances({})).toEqual({});
  });
});

describe('settle', () => {
  it('matches the largest debt with the largest credit first', () => {
    const balance = balances({ Asha: 2400, Dev: 600, Meera: 1500, Kabir: 300 });
    expect(balance).toEqual({ Asha: 1200, Dev: -600, Meera: 300, Kabir: -900 });
    expect(settle(balance)).toEqual([
      { from: 'Kabir', to: 'Asha', amount: 900 },
      { from: 'Dev', to: 'Meera', amount: 300 },
      { from: 'Dev', to: 'Asha', amount: 300 },
    ]);
  });
  it('clears every balance in at most three transfers for four people', () => {
    const cases = [
      [0, 0, 0, 0],
      [500, 500, 500, 500],
      [700, 0, 100, 0],
      [100, 200, 300, 500],
      [0, 0, 0, 100.01],
    ];
    for (const [a, b, c, d] of cases) {
      const left = balances({ a, b, c, d });
      const transfers = settle(left);
      expect(transfers.length).toBeLessThanOrEqual(3);
      for (const t of transfers) {
        left[t.from] += t.amount;
        left[t.to] -= t.amount;
      }
      for (const amount of Object.values(left)) expect(Math.abs(amount)).toBeLessThan(0.01);
    }
  });
});

describe('receive', () => {
  it('keeps one copy of a message that arrives twice', () => {
    const once = receive([], { id: 1 });
    expect(receive(once, { id: 1 })).toEqual([{ id: 1 }]);
    expect(receive(once, { id: 2 })).toEqual([{ id: 1 }, { id: 2 }]);
  });
});

describe('duration', () => {
  it('reads as hours and minutes', () => {
    expect([15, 60, 195].map(duration)).toEqual(['15 min', '1 h', '3 h 15 min']);
  });
});

describe('2048', () => {
  it('merges each pair once, from the edge the tiles move towards', () => {
    const row = (...cells: number[]) => {
      const result = move([...cells, ...Array(12).fill(0)], 'left');
      return [...result.board.slice(0, 4), result.score];
    };
    expect(row(2, 2, 2, 2)).toEqual([4, 4, 0, 0, 8]);
    expect(row(2, 0, 2, 4)).toEqual([4, 4, 0, 0, 4]);
    expect(row(4, 4, 8, 0)).toEqual([8, 8, 0, 0, 8]);
    expect(row(2, 4, 2, 4)).toEqual([2, 4, 2, 4, 0]);
  });
  it('moves in all four directions', () => {
    const board = [2, 0, 0, 2, 0, 0, 0, 0, 4, 0, 0, 0, 4, 0, 0, 2];
    expect(move(board, 'left').board).toEqual([4, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 4, 2, 0, 0]);
    expect(move(board, 'right').board).toEqual([0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 4, 2]);
    expect(move(board, 'up').board).toEqual([2, 0, 0, 4, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(move(board, 'down').board).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 8, 0, 0, 4]);
    expect(move(board, 'up').score).toBe(12);
  });
  it('reports when nothing moved', () => {
    const board = [2, 4, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    expect(move(board, 'left').moved).toBe(false);
    expect(move(board, 'right').moved).toBe(true);
  });
  it('spawns a 2 nine times in ten, on an empty cell', () => {
    const tiles = toTiles([2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0]);
    const feed =
      (...values: number[]) =>
      () =>
        values.shift()!;
    expect(spawnTile(tiles, 99, feed(0.99, 0.89)).at(-1)).toEqual({ id: 99, cell: 15, value: 2 });
    expect(spawnTile(tiles, 99, feed(0, 0.9)).at(-1)).toEqual({ id: 99, cell: 14, value: 4 });
  });
  it('is over only when the board is full and no neighbours match', () => {
    const full = [2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2];
    expect(hasMoves(full)).toBe(false);
    expect(hasMoves([...full.slice(0, 15), 0])).toBe(true);
    expect(hasMoves([...full.slice(0, 15), 4])).toBe(true);
  });
});
