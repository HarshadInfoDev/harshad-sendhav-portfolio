/// <reference lib="webworker" />
import { StageMessage, StageReply } from './protocol';
import { Wall } from './wall';

const reply = (message: StageReply) => postMessage(message);
let wall: Wall | undefined;
let ready = false;
let failed = false;
let running = false;
let entered = false;
let drawn = false;
let last = 0;
let times: number[] = [];

function fail(error: unknown, lost = wall?.lost ?? false): void {
  if (failed) return;
  failed = true;
  ready = false;
  wall = undefined;
  reply({ type: 'fail', reason: error instanceof Error ? error.message : String(error), lost });
}

function tick(now: number): void {
  if (!ready || !wall) return;
  if (last) times.push(now - last);
  last = now;
  try {
    running = wall.draw(now);
  } catch (error) {
    return fail(error);
  }
  if (!drawn) reply({ type: 'drawn' });
  drawn = true;
  if (running) return void requestAnimationFrame(tick);
  const sum = times.reduce((a, b) => a + b, 0);
  reply({
    type: 'settled',
    times: { frames: times.length, mean: sum / (times.length || 1), worst: Math.max(0, ...times) },
  });
  times = [];
  last = 0;
}

/** Draws only while something changes. A still page costs nothing. */
function wake(): void {
  if (running || !ready || !entered) return;
  running = true;
  requestAnimationFrame(tick);
}

addEventListener('message', async ({ data }: MessageEvent<StageMessage>) => {
  switch (data.type) {
    case 'init':
      try {
        wall = new Wall(data);
        data.canvas.addEventListener('webglcontextlost', () => fail('Graphics context lost', true));
        await wall.start();
        // Posters and tests jump straight to later scenes, so they wait for every portrait.
        const rest = wall.finish();
        if (data.still) await rest;
        ready = true;
        reply({ type: 'ready' });
        rest.then(wake, fail);
      } catch (error) {
        return fail(error);
      }
      break;
    case 'enter':
      entered = true;
      wall?.enter(data.entrance);
      break;
    case 'pulse':
      wall?.pulse(data.x, data.y);
      break;
    case 'frame':
      wall?.frame(data);
      break;
    case 'pointer':
      wall?.point(data.x, data.y, data.on);
      break;
    case 'size':
      if (ready) wall?.resize(data.width, data.height, data.dpr);
      break;
    case 'theme':
      wall?.theme(data.light);
      break;
  }
  wake();
});
