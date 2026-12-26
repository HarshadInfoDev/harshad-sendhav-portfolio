import {
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Quaternion,
  SRGBColorSpace,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  FULL,
  Grid,
  LAYERS,
  LITE,
  Picture,
  SLAB,
  SLAB_GAP,
  STRIDE,
  WALL_H,
  WALL_W,
  random,
  relief,
  slabs,
} from './formations';
import { Look, Rect, StageFrame, StageInit } from './protocol';

/** The visible height of the viewport in world units at the depth of the wall. */
const VIEW = 100;
const FOV = 26;
const PAPER = new Color('#fbf5f2');
const INK = new Color('#121a33');
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const glide = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

interface Loaded {
  bitmap: ImageBitmap;
  picture: Picture;
}

async function load(base: string, name: string, grid: Grid): Promise<Loaded> {
  const [colour, depth] = await Promise.all(
    [`${base}${name}.webp`, `${base}${name}-depth.webp`].map(async (u) => {
      const response = await fetch(u);
      if (!response.ok) throw new Error(`${response.status} for ${u}`);
      return createImageBitmap(await response.blob(), { premultiplyAlpha: 'none' });
    }),
  );
  const sample = (image: ImageBitmap, channel: number) => {
    const canvas = new OffscreenCanvas(grid.cols, grid.rows);
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, grid.cols, grid.rows);
    const data = ctx.getImageData(0, 0, grid.cols, grid.rows).data;
    return new Uint8ClampedArray(grid.cols * grid.rows).map((_, i) => data[i * 4 + channel]);
  };
  return { bitmap: colour, picture: { alpha: sample(colour, 3), depth: sample(depth, 0) } };
}

/** One wall of lacquered blocks: portrait, second portrait, technology stack, portrait again. */
export class Wall {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 40, 520);
  private readonly group = new Group();
  private readonly grid: Grid;
  private readonly count: number;
  private mesh!: InstancedMesh;
  private fx!: InstancedBufferAttribute;
  private hero!: Float32Array;
  private about!: Float32Array;
  private contact!: Float32Array;
  private stack!: ReturnType<typeof slabs>;
  private readonly delay: Float32Array;
  /** Where each block floats before it finds its place: x, y, z from -0.5 to 0.5, and its turn. */
  private readonly dust: Float32Array;
  private readonly thread: Mesh;
  private readonly invoice: Mesh;

  private readonly key = new DirectionalLight('#f2f7ff', 3.1);
  private readonly rim = new DirectionalLight('#a9dcff', 3.4);
  private readonly fill = new AmbientLight('#ffe9e6', 0.5);
  private readonly lamp = new PointLight('#fff1e4', 0, 0, 0);
  private readonly uniforms = {
    uA: { value: null as Texture | null },
    uB: { value: null as Texture | null },
    uC: { value: null as Texture | null },
    uCell: { value: [0, 0] },
    uLift: { value: 0.12 },
    uSignal: { value: new Color('#ff5b45') },
  };

  private width = 1;
  private height = 1;
  private dpr = 1;
  private maxDpr = 2;
  private target?: StageFrame;
  private t = 0;
  private step = 0;
  private closing = 1;
  private spin = 0;
  private born = -1;
  private burst = false;
  private readonly wave = { x: 0, y: 0, born: -1 };
  private readonly pointer = { x: 0, y: 0, on: 0, tx: 0, ty: 0, ton: 0 };
  private light: number;
  private look: Look;
  private readonly blockColour = new Color();
  private readonly glowColour = new Color();
  private slow = 0;
  private drawn = 0;
  private last = 0;
  private readonly still: boolean;
  private readonly q = new Quaternion();
  private readonly e = new Euler();
  private readonly v = new Vector3();
  private readonly w = new Vector3();

  constructor(private readonly init: StageInit) {
    // Some engines offer WebGL to the page but not to workers.
    const options = { alpha: true, antialias: true, powerPreference: 'high-performance' } as const;
    const context = init.canvas.getContext('webgl2', options);
    if (!context) throw new Error('No WebGL in workers');
    this.renderer = new WebGLRenderer({ canvas: init.canvas, context, ...options });
    this.grid = init.lite ? LITE : FULL;
    this.count = this.grid.cols * this.grid.rows;
    this.still = init.still;
    this.look = init.look;
    this.light = init.look.lit;
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.shadowMap.enabled = !init.lite;
    this.renderer.shadowMap.type = PCFShadowMap;

    this.camera.position.z = VIEW / 2 / Math.tan((FOV * Math.PI) / 360);
    this.key.position.set(-80, 95, 120);
    this.key.castShadow = !init.lite;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.25;
    this.key.shadow.radius = 3;
    Object.assign(this.key.shadow.camera, {
      left: -75,
      right: 75,
      top: 75,
      bottom: -75,
      near: 20,
      far: 340,
    });
    this.rim.position.set(110, 35, -55);
    this.scene.add(this.key, this.key.target, this.rim, this.fill, this.lamp, this.group);

    const rnd = random(11);
    this.delay = new Float32Array(this.count).map((_, i) => {
      const row = 1 - ((i / this.grid.cols) | 0) / this.grid.rows;
      return clamp(row * 0.72 + rnd() * 0.28);
    });

    this.dust = new Float32Array(this.count * 4).map(() => rnd() - 0.5);

    const paper = new MeshStandardMaterial({
      color: '#fbf5f2',
      roughness: 0.7,
      emissive: '#fbf5f2',
      emissiveIntensity: 0.35,
    });
    this.invoice = new Mesh(new BoxGeometry(15, 0.7, 20), paper);
    const printed = new MeshBasicMaterial({ color: '#121a33' });
    for (const [w, d, px, pz] of [
      [5, 2, -4, -7.4],
      [11, 0.7, 0, -3.4],
      [11, 0.7, 0, -1],
      [11, 0.7, 0, 1.4],
      [11, 0.7, 0, 3.8],
      [4.5, 2, 3.2, 7.4],
    ]) {
      const line = new Mesh(new BoxGeometry(w, 0.2, d), printed);
      line.position.set(px, 0.4, pz);
      this.invoice.add(line);
    }
    this.thread = new Mesh(
      new BoxGeometry(0.5, 1, 0.5),
      new MeshBasicMaterial({ color: '#fbf5f2' }),
    );
    this.invoice.castShadow = true;
    this.invoice.visible = this.thread.visible = false;
    this.group.add(this.invoice, this.thread);
  }

  async start(): Promise<void> {
    // Only the first portrait holds up the entrance. The others follow (see finish).
    const hero = await load(this.init.portraits, 'hero', this.grid);
    this.hero = this.about = this.contact = relief(this.grid, hero.picture);
    this.stack = slabs(this.grid);
    const first = this.texture(hero.bitmap);
    this.uniforms.uA.value = this.uniforms.uB.value = this.uniforms.uC.value = first;
    this.uniforms.uCell.value = [1 / this.grid.cols, 1 / this.grid.rows];
    this.build();
    this.dress(this.look);
    (this.mesh.material as MeshStandardMaterial).color.copy(this.blockColour);
    this.uniforms.uSignal.value.copy(this.glowColour);
    this.studio();
    this.resize(this.init.width, this.init.height, this.init.dpr);
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  /** Loads the portraits further down the page. */
  async finish(): Promise<void> {
    const [about, contact] = await Promise.all(
      ['about', 'contact'].map((name) => load(this.init.portraits, name, this.grid)),
    );
    this.about = relief(this.grid, about.picture);
    this.contact = relief(this.grid, contact.picture);
    this.uniforms.uB.value = this.texture(about.bitmap);
    this.uniforms.uC.value = this.texture(contact.bitmap);
  }

  private texture(bitmap: ImageBitmap): Texture {
    const texture = new Texture(bitmap);
    texture.flipY = false;
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  }

  private build(): void {
    const { cols, rows } = this.grid;
    const geometry = new BoxGeometry(1, 1, 1);
    const cell = new Float32Array(this.count * 3);
    const rnd = random(3);
    for (let i = 0; i < this.count; i++) {
      cell.set([(i % cols) / cols, ((i / cols) | 0) / rows, 0.86 + rnd() * 0.28], i * 3);
    }
    geometry.setAttribute('aCell', new InstancedBufferAttribute(cell, 3));
    // Photo strength, signal glow, which photo
    this.fx = new InstancedBufferAttribute(new Float32Array(this.count * 3), 3);
    this.fx.setUsage(DynamicDrawUsage);
    geometry.setAttribute('aFx', this.fx as unknown as BufferAttribute);

    const material = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.34, metalness: 0 });
    material.envMapIntensity = 0.75;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute vec3 aCell; attribute vec3 aFx; uniform vec2 uCell;
          varying vec2 vCap; varying vec3 vFx; varying float vFace; varying float vShade;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vCap = aCell.xy + vec2(position.x + 0.5, 0.5 - position.y) * uCell;
          vFx = aFx; vFace = step(0.9, normal.z); vShade = aCell.z;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uA; uniform sampler2D uB; uniform sampler2D uC; uniform float uLift; uniform vec3 uSignal;
          varying vec2 vCap; varying vec3 vFx; varying float vFace; varying float vShade;
          float gPhoto;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec4 photo = vFx.z < 0.5 ? texture2D(uA, vCap) : vFx.z < 1.5 ? texture2D(uB, vCap) : texture2D(uC, vCap);
          gPhoto = vFx.x * vFace * smoothstep(0.35, 0.75, photo.a);
          diffuseColor.rgb = mix(diffuseColor.rgb * vShade, photo.rgb * 0.5, gPhoto);
          diffuseColor.rgb = mix(diffuseColor.rgb, uSignal, vFx.y * 0.98);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          roughnessFactor = mix(roughnessFactor, 0.72, gPhoto);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          totalEmissiveRadiance += photo.rgb * gPhoto * uLift + uSignal * vFx.y * 0.22;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `// Photographs are matt: gloss would turn black hair and cloth grey.
          outgoingLight = mix(outgoingLight, totalDiffuse + totalEmissiveRadiance, gPhoto * 0.9);
          #include <opaque_fragment>`,
        );
    };
    this.mesh = new InstancedMesh(geometry, material, this.count);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.castShadow = this.mesh.receiveShadow = !this.init.lite;
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);
  }

  /** Soft boxes for the lacquer to reflect: one large cool lamp, one strip, a red room. */
  private studio(): void {
    const room = new Scene();
    room.background = new Color('#1a1420');
    const box = (
      color: string,
      power: number,
      w: number,
      h: number,
      x: number,
      y: number,
      z: number,
    ) => {
      const panel = new Mesh(
        new BoxGeometry(w, h, 0.1),
        new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }),
      );
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      room.add(panel);
    };
    box('#eef7ff', 9, 7, 3.5, -5, 6, 5);
    box('#b9e2ff', 7, 1.2, 9, 8, 1, -2);
    box('#ffd7cf', 1.5, 9, 2, 0, -7, 3);
    const generator = new PMREMGenerator(this.renderer);
    this.scene.environment = generator.fromScene(room, 0.03).texture;
    generator.dispose();
  }

  get lost(): boolean {
    return this.renderer.getContext().isContextLost();
  }

  resize(width: number, height: number, dpr: number): void {
    this.width = width;
    this.height = height;
    this.dpr = Math.min(dpr, this.maxDpr);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  frame(target: StageFrame): void {
    // Off screen there is nothing to ease from: start the next scene where it belongs.
    if (!this.target?.visible) {
      this.t = target.t;
      this.step = target.step;
      this.closing = target.closing;
      this.spin = target.spin;
    }
    this.target = target;
  }
  enter(entrance: 'assemble' | 'burst'): void {
    this.burst = entrance === 'burst';
  }
  pulse(x: number, y: number): void {
    Object.assign(this.wave, { x, y, born: 0 });
  }
  point(x: number, y: number, on: boolean): void {
    this.pointer.tx = x;
    this.pointer.ty = y;
    this.pointer.ton = on ? 1 : 0;
  }
  /** Takes on the colours of a chapter. draw() fades to them. */
  dress(look: Look): void {
    this.look = look;
    this.blockColour.set(look.block);
    this.glowColour.set(look.glow);
  }

  /** Draws once and returns whether anything is still moving. */
  draw(now: number): boolean {
    const f = this.target;
    if (!f?.visible) {
      // The canvas is see-through: leave nothing behind on the pages without a figure.
      this.renderer.clear();
      this.last = now;
      return false;
    }
    if (this.born < 0) this.born = now;
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    const ease = this.still ? 1 : 1 - Math.exp(-dt * 9);
    const p = this.pointer;
    this.t = mix(this.t, f.t, ease);
    this.step = mix(this.step, f.step, ease);
    this.closing = mix(this.closing, f.closing, ease);
    this.spin = mix(this.spin, f.spin, ease);
    p.x = mix(p.x, p.tx, ease * 0.7);
    p.y = mix(p.y, p.ty, ease * 0.7);
    p.on = mix(p.on, p.ton, ease * 0.5);
    const fade = this.still ? 1 : 1 - Math.exp(-dt * 5);
    this.light = mix(this.light, this.look.lit, fade);
    const blocks = (this.mesh.material as MeshStandardMaterial).color;
    const changing =
      Math.abs(blocks.r - this.blockColour.r) + Math.abs(blocks.g - this.blockColour.g) > 0.004;
    blocks.lerp(this.blockColour, fade);
    this.uniforms.uSignal.value.lerp(this.glowColour, fade);
    const intro = this.still ? 1 : this.arrival(now - this.born);
    if (this.wave.born === 0) this.wave.born = now;
    const age = this.wave.born > 0 ? (now - this.wave.born) / 1500 : 1;
    if (age >= 1) this.wave.born = -1;

    this.lights();
    this.pose(f.rect);
    this.blocks(Math.min(intro, this.closing), age);
    this.renderer.render(this.scene, this.camera);
    this.measure(dt);

    return (
      intro < 1 ||
      now - this.born < 100 ||
      age < 1 ||
      Math.abs(this.t - f.t) > 0.0005 ||
      Math.abs(this.step - f.step) > 0.001 ||
      Math.abs(this.closing - f.closing) > 0.001 ||
      Math.abs(this.spin - f.spin) > 0.001 ||
      Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) > 0.5 ||
      Math.abs(p.on - p.ton) > 0.004 ||
      changing ||
      Math.abs(this.light - this.look.lit) > 0.004
    );
  }

  /** Progress of the entrance: 0 is dust, 1 is assembled. A burst goes most of the way back first. */
  private arrival(ms: number): number {
    if (!this.burst) return clamp(ms / 3000);
    const back = 900;
    return ms < back ? 1 - 0.68 * smooth(ms / back) : clamp(0.32 + (0.68 * (ms - back)) / 2300);
  }

  private lights(): void {
    const l = this.light;
    (this.thread.material as MeshBasicMaterial).color.copy(PAPER).lerp(INK, l);
    this.key.intensity = mix(3.3, 2.7, l);
    this.rim.intensity = mix(3.6, 1.2, l);
    this.fill.intensity = mix(0.35, 1.5, l);
    // Half of each photo is its own light, so the relief never hides the face.
    this.uniforms.uLift.value = mix(0.52, 0.5, l);
    this.scene.environmentIntensity = mix(0.8, 1.1, l);
    this.lamp.intensity = this.pointer.on * mix(3.2, 0.9, l);
  }

  /** Fits the wall into its slot on the page and turns it towards the visitor's pointer. */
  private pose([cx, cy, w, h]: Rect): void {
    const px = VIEW / this.height;
    const s = clamp(this.t - 1);
    const k = smooth(s);
    const x = (cx - this.width / 2) * px;
    const y = (this.height / 2 - cy) * px;
    const portrait = Math.min((w * px) / WALL_W, (h * px) / WALL_H);
    const stack = Math.min((w * px) / (SLAB * 1.72), (h * px) / (SLAB_GAP * 4 + SLAB * 0.8));
    const scale = mix(portrait, stack, k);
    // The invoice hangs beside the slabs, so the slabs stand a little left of the middle.
    this.group.position.set(x - 7.5 * stack * k, y, 0);
    this.group.scale.setScalar(scale);

    const nx = ((this.pointer.x - cx) / this.width) * this.pointer.on;
    const ny = ((this.pointer.y - cy) / this.height) * this.pointer.on;
    const turn = smooth(clamp(this.t)) * mix(0.17, -0.3, this.spin);
    // Away from the middle of the screen the portrait turns to keep facing the visitor.
    // Without a pointer, scrolling tilts it a little, so the depth still shows.
    const tilt = this.init.lite ? clamp(cy / this.height) - 0.5 : 0;
    const face = -Math.atan(this.group.position.x / this.camera.position.z) * 0.85;
    this.e.set(
      mix(ny * 0.24 - tilt * 0.5, 0.56 + ny * 0.06, k),
      mix(face + turn + nx * 0.6 + tilt * 0.34, 0.78 + nx * 0.16, k),
      0,
    );
    this.group.quaternion.setFromEuler(this.e);
    this.key.target.position.copy(this.group.position);
    this.key.position.set(x - 80, y + 95, 120);
    this.key.target.updateMatrixWorld();
    this.lamp.position.set(
      (this.pointer.x - this.width / 2) * px,
      (this.height / 2 - this.pointer.y) * px,
      34,
    );
  }

  private blocks(intro: number, age: number): void {
    const { about, delay, dust, stack, count } = this;
    const closing = this.target?.scene === 'closing';
    const first = closing ? this.contact : this.hero;
    const m = this.mesh.instanceMatrix.array as Float32Array;
    const fx = this.fx.array as Float32Array;
    const flip = clamp(this.t);
    const build = clamp(this.t - 1);
    const size = this.group.scale.x;
    const px = VIEW / this.height;

    // Page positions in the wall's own coordinates: blocks under the pointer press in and come apart.
    const local = (x: number, y: number, out: Vector3) =>
      out
        .set(
          (x - this.width / 2) * px - this.group.position.x,
          (this.height / 2 - y) * px - this.group.position.y,
          0,
        )
        .applyQuaternion(this.q.copy(this.group.quaternion).invert())
        .divideScalar(size);
    local(this.pointer.x, this.pointer.y, this.v);
    local(this.wave.x, this.wave.y, this.w);
    const front = age * 120;
    const swell = age < 1 ? 11 * (1 - age) ** 1.4 : 0;
    // The dust fills the whole viewport, wherever the wall stands.
    const wide = (VIEW * this.camera.aspect * 1.15) / size;
    const high = (VIEW * 1.1) / size;
    const homeX = this.group.position.x / size;
    const homeY = this.group.position.y / size;
    const press = this.pointer.on * (1 - smooth(build)) * 12;
    const reach = 1 / (2 * 7 * 7);

    for (let i = 0; i < count; i++) {
      const o = i * STRIDE;
      const d = delay[i];
      // Portrait to portrait: each block draws back, changes picture and returns.
      const f = clamp(flip * 1.6 - (1 - d) * 0.6);
      const e = smooth(f);
      const from = e < 0.5 ? first : about;
      let x = from[o];
      let y = from[o + 1];
      let z = from[o + 2];
      let sx = from[o + 3];
      let sy = from[o + 4];
      let sz = from[o + 5];
      if (f > 0 && f < 1) {
        const tuck = Math.sin(e * Math.PI);
        sz *= 1 - tuck * 0.9;
        z = mix(z, -8, tuck);
        sx *= 1 - tuck * 0.35;
        sy *= 1 - tuck * 0.35;
      }
      if (press > 0.02) {
        const dx = x - this.v.x;
        const dy = y - this.v.y;
        const near = press * Math.exp(-(dx * dx + dy * dy) * reach);
        z -= near;
        sx *= 1 - near * 0.034;
        sy *= 1 - near * 0.034;
      }
      if (swell > 0.05 && build < 0.5) {
        const off = Math.hypot(x - this.w.x, y - this.w.y) - front;
        const crest = swell * Math.exp((-off * off) / 130);
        z += crest;
        sx *= 1 - crest * 0.04;
        sy *= 1 - crest * 0.04;
      }
      let photo = 1;
      let glow = 0;

      // Portrait to stack
      const b = smooth(clamp(build * 1.55 - d * 0.55));
      if (b > 0) {
        const l = stack.layer[i];
        const near = clamp(1 - Math.abs(this.step - l));
        const tall = 1.5 + stack.height[i] * (1.6 + 5.2 * smooth(near));
        const part = (l < this.step ? 1 : -1) * clamp(Math.abs(l - this.step)) * 3.2;
        const ty = stack.base[o + 1] + part + tall / 2;
        const arc = Math.sin(b * Math.PI);
        x = mix(x, stack.base[o], b);
        y = mix(y, ty, b) + arc * 5;
        z = mix(z, stack.base[o + 2], b) + arc * 16;
        sx = mix(sx, stack.base[o + 3], b);
        sy = mix(sy, tall, b);
        sz = mix(sz, stack.base[o + 5], b);
        photo = 1 - clamp(b * 2.2);
        glow = near * b * (stack.height[i] > 0.02 ? 0.35 + 0.65 * stack.height[i] : 0);
      }

      // Entrance: dust fills the screen, then every block spirals into its place.
      if (intro < 1 && sx > 0) {
        const j = i * 4;
        const n = glide(clamp(intro * 1.7 - 0.12 - (d * 0.6 + (dust[j + 3] + 0.5) * 0.4) * 0.58));
        const turn = (1 - n) * (1.1 + dust[j + 3]);
        const fx0 = dust[j] * wide - homeX - x;
        const fy0 = dust[j + 1] * high - homeY - y;
        const far = 1 - n;
        x += (fx0 * Math.cos(turn) - fy0 * Math.sin(turn)) * far;
        y += (fx0 * Math.sin(turn) + fy0 * Math.cos(turn)) * far;
        z = mix(dust[j + 2] * 110 - 10, z, n);
        const speck = clamp(intro * 9) * mix(0.3 + (dust[j + 2] + 0.5) * 0.45, 1, n);
        sx *= speck;
        sy *= speck;
        sz = mix(sx, sz, n * n);
      }

      const a = i * 16;
      m[a] = sx;
      m[a + 5] = sy;
      m[a + 10] = sz;
      m[a + 12] = x;
      m[a + 13] = y;
      m[a + 14] = z;
      m[a + 15] = 1;
      fx[i * 3] = photo;
      fx[i * 3 + 1] = glow;
      fx[i * 3 + 2] = e >= 0.5 ? 1 : closing ? 2 : 0;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.fx.needsUpdate = true;

    // The invoice travels down through the layers on its thread.
    const shown = smooth(clamp((build - 0.75) * 4));
    this.invoice.visible = this.thread.visible = shown > 0.01;
    if (shown > 0.01) {
      const at = Math.min(this.step, LAYERS - 1);
      const y = (2 - at) * SLAB_GAP + 10.5;
      const edge = SLAB / 2 + 4.5;
      this.invoice.position.set(edge, y, edge);
      this.invoice.rotation.y = -Math.PI / 4 - 0.2;
      this.invoice.scale.setScalar(shown);
      const top = 2.6 * SLAB_GAP + 8;
      this.thread.position.set(edge, (top + y) / 2, edge);
      this.thread.scale.set(shown, Math.max(0.01, top - y), shown);
    }
  }

  /** Steps the quality down on slow graphics, and gives up when even that is too slow. */
  private measure(dt: number): void {
    if (this.init.force || this.still) return;
    this.drawn++;
    if (this.drawn < 12) return;
    this.slow = mix(this.slow, dt, 0.08);
    if (this.drawn % 45) return;
    if (this.slow > 0.03 && this.dpr > 1) {
      this.maxDpr = 1;
      this.resize(this.width, this.height, 1);
    } else if (this.slow > 0.03 && this.key.castShadow) {
      this.key.castShadow = false;
    } else if (this.slow > 0.048) {
      throw new Error('Too slow');
    }
  }
}
