/// <reference lib="webworker" />
import { StageMessage, StageReply } from './protocol';
import { Wall } from './wall';

const reply = (message: StageReply) => postMessage(message);
let wall: Wall | undefined;
let ready = false;
let running = false;

function fail(error: unknown): void {
  ready = false;
  wall = undefined;
  reply({ type: 'fail', reason: error instanceof Error ? error.message : String(error) });
}

function tick(now: number): void {
  if (!ready || !wall) return;
  try {
    running = wall.draw(now);
  } catch (error) {
    return fail(error);
  }
  if (running) requestAnimationFrame(tick);
  else reply({ type: 'settled' });
}

/** Draws only while something changes. A still page costs nothing. */
function wake(): void {
  if (running || !ready) return;
  running = true;
  requestAnimationFrame(tick);
}

addEventListener('message', async ({ data }: MessageEvent<StageMessage>) => {
  switch (data.type) {
    case 'init':
      try {
        wall = new Wall(data);
        data.canvas.addEventListener('webglcontextlost', () => fail('Graphics context lost'));
        await wall.start();
        ready = true;
        reply({ type: 'ready' });
      } catch (error) {
        return fail(error);
      }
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
