/** Messages between the page and the 3D worker. Sizes and positions are CSS pixels in the viewport. */

/** Names of renderers that draw on the processor. */
export const SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;

/** Centre x, centre y, width, height. */
export type Rect = readonly [number, number, number, number];

export interface StageInit {
  type: 'init';
  canvas: OffscreenCanvas;
  width: number;
  height: number;
  dpr: number;
  light: boolean;
  /** Fewer blocks and no shadows. */
  lite: boolean;
  /** Draw even without a graphics card (tests and poster images). */
  force: boolean;
  /** Skip the entrance. */
  still: boolean;
  /** Folder with <name>.webp and <name>-depth.webp for each portrait. */
  portraits: string;
}

export interface StageFrame {
  type: 'frame';
  /** The closing scene shows its own portrait. */
  scene: 'story' | 'closing';
  /** 0 hero, 1 about, 2 stack. Fractions are the way between them. */
  t: number;
  /** Active layer of the stack, 0 to 4, fractional. */
  step: number;
  /** How far the second portrait has turned, 0 to 1. */
  spin: number;
  /** How far the closing portrait has assembled, 0 to 1. 1 everywhere else. */
  closing: number;
  rect: Rect;
  visible: boolean;
}

export type StageMessage =
  | StageInit
  | StageFrame
  | { type: 'pointer'; x: number; y: number; on: boolean }
  | { type: 'size'; width: number; height: number; dpr: number }
  | { type: 'theme'; light: boolean };

export type StageReply = { type: 'ready' } | { type: 'settled' } | { type: 'fail'; reason: string };
