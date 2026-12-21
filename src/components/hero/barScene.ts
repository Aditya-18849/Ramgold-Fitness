import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, Group, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, PlaneGeometry, RepeatWrapping, Scene, SRGBColorSpace, TorusGeometry, Vector2, WebGLRenderer,
  type BufferGeometry, type Material, type Texture,
} from "three";
import { EMBLEM_G, EMBLEM_R } from "@/components/ui/Brand";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ramp = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t: number) => 1 - (1 - t) ** 4;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Plate face artwork: monogram either side of the hub, lettering round the edge. */
function faceArt() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#fff";
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-anton") || "Impact";
  g.font = `92px ${family}, Impact, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.translate(512, 512);
  const arc = (text: string, centre: number) => {
    const chars = [...text];
    const widths = chars.map((ch) => g.measureText(ch).width + 15);
    const R = 372;
    let a = centre - widths.reduce((s, w) => s + w, 0) / R / 2;
    chars.forEach((ch, i) => {
      a += widths[i] / R / 2;
      g.save();
      g.rotate(a);
      g.translate(0, -R);
      g.fillText(ch, 0, 0);
      g.restore();
      a += widths[i] / R / 2;
    });
  };
  arc("RAMGOLD", 0);
  arc("FITNESS", Math.PI);
  for (const s of [-1, 1]) {
    g.save();
    g.translate(s * 372, 0);
    g.scale(0.27, 0.27);
    g.translate(-567, -440);
    g.fill(new Path2D(EMBLEM_R));
    g.fill(new Path2D(EMBLEM_G));
    g.restore();
  }
  const t = new CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

/** A square canvas to paint a texture on, in the page or in a worker. */
export function sheet(size: number) {
  if (typeof document === "undefined") return new OffscreenCanvas(size, size) as unknown as HTMLCanvasElement;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}

export function knurl() {
  const c = sheet(32);
  const g = c.getContext("2d")!;
  g.fillStyle = "#888";
  g.fillRect(0, 0, 32, 32);
  g.strokeStyle = "#111";
  g.lineWidth = 5;
  for (const [x1, y1, x2, y2] of [[0, 0, 32, 32], [32, 0, 0, 32]]) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(10, 70);
  return t;
}

/** Light tent: warm strips in a black room, so the metal has something to reflect. */
export function studio(renderer: WebGLRenderer) {
  const room = new Scene();
  const strip = (w: number, h: number, x: number, y: number, z: number, color: number, power: number) => {
    const m = new MeshBasicMaterial({ color });
    m.color.multiplyScalar(power);
    const mesh = new Mesh(new PlaneGeometry(w, h), m);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  strip(14, 1.4, 0, 8, 2, 0xfff1d6, 9);
  strip(1.2, 9, -8, 1, 5, 0xffd48a, 7);
  strip(0.8, 9, 8, 2, 4, 0xffffff, 7);
  strip(12, 0.5, 0, -5, 6, 0xc98a2e, 3);
  strip(3, 5, 4, 3, 9, 0xffe6bd, 2.4);
  strip(9, 1.1, -2, 5, 9, 0xfff0d2, 5);
  const pmrem = new PMREMGenerator(renderer);
  const rt = pmrem.fromScene(room, 0.02);
  pmrem.dispose();
  room.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as Material).dispose();
    }
  });
  return rt;
}

export function createBarScene(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const env = studio(renderer);
  scene.environment = env.texture;
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  const key = new DirectionalLight(0xffdfa8, 1.7);
  key.position.set(-4, 6, 6);
  const rim = new DirectionalLight(0xc9a34a, 2.2);
  rim.position.set(6, 2, -5);
  const front = new DirectionalLight(0xffe9c4, 0.8);
  front.position.set(-3, 3, 9);
  scene.add(key, rim, front);

  const art = faceArt();
  const grip = knurl();
  const textures: Texture[] = [art, grip];
  const steel = new MeshStandardMaterial({ color: 0x9a958a, metalness: 1, roughness: 0.27 });
  const knurled = new MeshStandardMaterial({ color: 0x8b867b, metalness: 1, roughness: 0.42, bumpMap: grip, bumpScale: 1.4 });
  const gold = new MeshStandardMaterial({ color: 0xd2a546, metalness: 1, roughness: 0.24 });
  const brass = new MeshStandardMaterial({ color: 0xc9a34a, metalness: 0.5, roughness: 0.35 });
  const rubber = new MeshStandardMaterial({ color: 0x191816, metalness: 0.3, roughness: 0.44 });
  const print = new MeshStandardMaterial({ color: 0xd9ac4c, metalness: 0.55, roughness: 0.42, alphaMap: art, transparent: true, depthWrite: false });

  const rig = new Group();
  const bar = new Group();
  rig.add(bar);
  scene.add(rig);
  const add = (geo: BufferGeometry, mat: Material, x = 0, parent: Group = bar) => {
    const m = new Mesh(geo, mat);
    m.position.x = x;
    parent.add(m);
    return m;
  };
  const rod = (r: number, len: number, seg = 48) => new CylinderGeometry(r, r, len, seg).rotateZ(Math.PI / 2);

  add(rod(0.062, 3.5), knurled);
  for (const x of [-0.55, 0.55]) add(rod(0.0635, 0.05), gold, x);
  for (const s of [-1, 1]) {
    add(rod(0.15, 0.1), gold, s * 1.78);
    add(rod(0.105, 1.36), steel, s * 2.5);
    add(rod(0.11, 0.05), brass, s * 3.19);
  }

  const plateGeo = (w: number) => {
    const h = w / 2;
    const half: [number, number][] = [[0.11, 1], [0.3, 1], [0.33, 0.55], [0.5, 0.55], [0.54, 0.92], [0.95, 0.92], [0.985, 0.75], [1, 0.5]];
    const pts = [...half.map(([r, k]) => new Vector2(r, -h * k)), ...half.toReversed().map(([r, k]) => new Vector2(r, h * k))];
    return new LatheGeometry(pts, 128).rotateZ(-Math.PI / 2);
  };
  const widths = [0.25, 0.21, 0.17];
  const plates: { group: Group; seat: number; side: number; i: number }[] = [];
  const faceGeo = new PlaneGeometry(1.98, 1.98);
  const rimGeo = new TorusGeometry(0.965, 0.011, 10, 128).rotateY(Math.PI / 2);
  const hubGeo = new TorusGeometry(0.3, 0.02, 12, 80).rotateY(Math.PI / 2);
  for (const side of [-1, 1]) {
    let x = 1.84;
    widths.forEach((w, i) => {
      const group = new Group();
      add(plateGeo(w), rubber, 0, group);
      add(rod(0.2, w * 1.03), gold, 0, group);
      add(rimGeo, gold, side * w * 0.43, group);
      add(hubGeo, gold, side * w * 0.5, group);
      const face = add(faceGeo, print, side * (w * 0.46 + 0.004), group);
      face.rotation.y = (side * Math.PI) / 2;
      bar.add(group);
      plates.push({ group, seat: side * (x + w / 2), side, i });
      x += w + 0.015;
    });
  }
  const clips = [-1, 1].map((side) => {
    const g = new Group();
    add(rod(0.19, 0.12), gold, 0, g);
    add(new BoxGeometry(0.1, 0.2, 0.12), steel, 0, g).position.y = 0.2;
    bar.add(g);
    return { g, side, seat: side * 2.62 };
  });

  let aspect = 1;
  let width = 0;
  let height = 0;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    aspect = w / h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, aspect < 1 ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };

  /** Draws the scene at scroll progress `p` (0 to 1), with pointer lean `px`, `py`. */
  const render = (p: number, time: number, px: number, py: number) => {
    const tall = aspect < 1;
    for (const { group, seat, side, i } of plates) {
      const t = ramp(p, 0.08 + i * 0.22, 0.3 + i * 0.22);
      const k = out(t);
      group.visible = t > 0;
      group.position.x = mix(side * 9, seat, k);
      group.rotation.x = side * (1 - k) * 7;
    }
    for (const { g, side, seat } of clips) {
      const t = ramp(p, 0.7, 0.8);
      g.visible = t > 0;
      g.position.x = mix(side * 6, seat, out(t));
    }
    const end = inOut(ramp(p, 0.76, 1));
    const turn = inOut(ramp(p, 0, 0.76));
    bar.rotation.x = Math.min(p, 0.76) * 1.6 * (1 - end) + Math.sin(time * 0.5) * 0.02;
    front.intensity = 0.8 + end * 2.4;
    rig.rotation.y = mix(mix(tall ? 0.95 : 0.5, tall ? -0.85 : -0.42, turn), -1.12, end) + px * 0.09;
    rig.rotation.z = mix(mix(tall ? 0.5 : 0.09, tall ? 0.3 : -0.05, turn), 0, end);
    rig.rotation.x = mix(0.16, 0.05, end) + py * 0.05;
    rig.position.y = Math.sin(time * 0.7) * 0.025 + (tall ? 0.75 * end : 0);
    rig.position.x = mix(0, tall ? -0.95 : -1.9, end);
    camera.position.set(0, 0, mix(tall ? 13 : 11.6, tall ? 12 : 9.2, end));
    renderer.render(scene, camera);
  };

  const dispose = () => {
    scene.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    [steel, knurled, gold, brass, rubber, print].forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
    env.dispose();
    renderer.dispose();
  };
  return { render, resize, dispose };
}
