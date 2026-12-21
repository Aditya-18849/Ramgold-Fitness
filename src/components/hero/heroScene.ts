import {
  ACESFilmicToneMapping, AdditiveBlending, BufferAttribute, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DirectionalLight, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
  BufferGeometry, type Material,
} from "three";
import { EMBLEM_G, EMBLEM_R } from "@/components/ui/Brand";
import { knurl, sheet, studio } from "./barScene";

const FOV = 28;
const DISTANCE = 12;

/** Canvas size in CSS pixels, and the band the pieces fit into on upright screens. */
export type Frame = { width: number; height: number; ratio: number; top: number; bottom: number };

/** The monogram alone, as a mask for gold print. */
function emblemArt() {
  const c = sheet(512);
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#fff";
  g.translate(256, 256);
  g.scale(0.44, 0.44);
  g.translate(-567, -440);
  g.fill(new Path2D(EMBLEM_R));
  g.fill(new Path2D(EMBLEM_G));
  const t = new CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

/** Soft round spot, for chalk and for the light behind the kettlebell. */
function spot() {
  const c = sheet(128);
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.35, "rgba(255,255,255,.42)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

/** Repeatable scatter, so every visit gets the same well placed dust. */
const scatter = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Height above rest, in fall heights: a dead drop, then one or two heavy bobs. */
const fall = 0.62;
const drop = (t: number) => {
  if (t <= 0) return 1;
  if (t < fall) return 1 - (t / fall) ** 2;
  const s = t - fall;
  return -0.075 * Math.exp(-3.4 * s) * Math.sin(8.5 * s);
};

/** The hero visual: one big kettlebell and two dumbbells, hung in the dark. */
export function createHeroScene(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const env = studio(renderer);
  scene.environment = env.texture;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 40);
  camera.position.z = DISTANCE;
  const key = new DirectionalLight(0xffdfa8, 1.7);
  key.position.set(-4, 6, 6);
  // Hot gold from behind on both sides: the black iron is drawn by its edges
  const rim = new DirectionalLight(0xffb84a, 7);
  rim.position.set(6, 2.5, -5);
  const edge = new DirectionalLight(0xe89a2c, 5);
  edge.position.set(-7, -1.5, -4.5);
  scene.add(key, rim, edge);

  const art = emblemArt();
  const grip = knurl();
  grip.repeat.set(10, 24);
  const steel = new MeshStandardMaterial({ color: 0x8b867b, metalness: 1, roughness: 0.42, bumpMap: grip, bumpScale: 1.4 });
  const gold = new MeshStandardMaterial({ color: 0xd2a546, metalness: 1, roughness: 0.24 });
  const iron = new MeshStandardMaterial({ color: 0x191816, metalness: 0.35, roughness: 0.42 });
  // Matt, so the mark on each end stays readable when the edge light hits it
  const cap = new MeshStandardMaterial({ color: 0x0f0e0c, metalness: 0, roughness: 0.92, envMapIntensity: 0.4 });
  const print = new MeshStandardMaterial({ color: 0xd9ac4c, metalness: 0.55, roughness: 0.42, alphaMap: art, transparent: true, depthWrite: false });
  const add = (parent: Group, geo: BufferGeometry, mat: Material, x = 0, y = 0) => {
    const m = new Mesh(geo, mat);
    m.position.set(x, y, 0);
    parent.add(m);
    return m;
  };
  const rod = (r: number, len: number) => new CylinderGeometry(r, r, len, 48).rotateZ(Math.PI / 2);

  // Dumbbell: about 3 units long, lying along x
  const dumbbell = new Group();
  add(dumbbell, rod(0.13, 1.3), steel);
  const head = new LatheGeometry(
    [[0, -0.42], [0.5, -0.42], [0.66, -0.3], [0.7, -0.18], [0.7, 0.18], [0.66, 0.3], [0.56, 0.4], [0.5, 0.42], [0.46, 0.38], [0, 0.38]].map(([r, y]) => new Vector2(r, y)), 64,
  ).rotateZ(-Math.PI / 2);
  for (const s of [-1, 1]) {
    const end = new Group();
    end.position.x = s * 1.08;
    if (s < 0) end.rotation.y = Math.PI;
    add(end, head, iron);
    add(end, rod(0.21, 0.16), gold, -0.47);
    add(end, new TorusGeometry(0.48, 0.022, 10, 64).rotateY(Math.PI / 2), gold, 0.41);
    add(end, new TorusGeometry(0.702, 0.014, 8, 64).rotateY(Math.PI / 2), gold);
    add(end, new CylinderGeometry(0.47, 0.47, 0.01, 64).rotateZ(Math.PI / 2), cap, 0.382);
    add(end, new PlaneGeometry(0.84, 0.84).rotateY(Math.PI / 2), print, 0.391);
    dumbbell.add(end);
  }

  // Kettlebell: hangs from the top of its handle, which is the group's origin
  const kettlebell = new Group();
  const bell = new Group();
  bell.position.y = -2.02;
  kettlebell.add(bell);
  const profile = Array.from({ length: 41 }, (_, i) => {
    const a = -Math.PI / 2 + 0.5 + (i / 40) * (Math.PI - 0.5);
    return new Vector2(Math.max(0, Math.cos(a)), Math.sin(a));
  });
  add(bell, new LatheGeometry([new Vector2(0, -0.878), ...profile], 72), iron);
  const curve = new CatmullRomCurve3([[-0.5, 0.72], [-0.68, 1.15], [-0.62, 1.68], [-0.32, 1.96], [0.32, 1.96], [0.62, 1.68], [0.68, 1.15], [0.5, 0.72]].map(([x, y]) => new Vector3(x, y, 0)));
  add(bell, new TubeGeometry(curve, 64, 0.145, 20), iron);
  for (const s of [-1, 1]) {
    const collar = add(bell, new TorusGeometry(0.155, 0.032, 12, 48).rotateX(Math.PI / 2), gold, s * 0.645, 1.02);
    collar.rotation.z = s * 0.3;
  }
  const band = add(bell, new TorusGeometry(0.8, 0.02, 8, 72).rotateX(Math.PI / 2), gold, 0, -0.62);
  band.scale.setScalar(0.985);
  add(bell, new SphereGeometry(1.004, 32, 32, Math.PI / 2 - 0.62, 1.24, Math.PI / 2 - 0.62, 1.24), print);

  const second = dumbbell.clone(); // shares geometry and materials
  scene.add(dumbbell, second, kettlebell);

  const soft = spot();
  const glow = new MeshBasicMaterial({ map: soft, color: 0x5c3f14, transparent: true, blending: AdditiveBlending, depthWrite: false });
  const halo = new Mesh(new PlaneGeometry(1, 1), glow);
  halo.renderOrder = -1;
  scene.add(halo);

  // Chalk: a little always hangs in the light, and each landing knocks more loose
  const AIR = 90;
  const PUFF = 34;
  const count = AIR + PUFF * 3;
  const at = new Float32Array(count * 3);
  const tint = new Float32Array(count * 3);
  const dust = new BufferGeometry();
  dust.setAttribute("position", new BufferAttribute(at, 3));
  dust.setAttribute("color", new BufferAttribute(tint, 3));
  const chalk = new PointsMaterial({ size: 0.11, map: soft, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false });
  const cloud = new Points(dust, chalk);
  cloud.frustumCulled = false;
  scene.add(cloud);
  const speck = (i: number, x: number, y: number, z: number, k: number) => {
    at.set([x, y, z], i * 3);
    tint.set([k, k * 0.74, k * 0.38], i * 3);
  };

  const frame: Frame = { width: 1, height: 1, ratio: 1, top: 0, bottom: 1 };
  const resize = (f: Frame) => {
    Object.assign(frame, f);
    renderer.setPixelRatio(f.ratio);
    renderer.setSize(f.width, f.height, false);
    camera.aspect = f.width / f.height;
    camera.updateProjectionMatrix();
  };

  /** `age` is seconds since the drop, `gone` how far the hero has scrolled away (0 to 1). */
  const render = (age: number, gone: number, px: number, py: number) => {
    const halfH = Math.tan((FOV * Math.PI) / 360) * DISTANCE;
    const halfW = halfH * camera.aspect;
    const tall = camera.aspect < 1;
    // Narrower screens leave less room beside the headline, so the pieces shrink with it.
    // Upright, they fill the band between the header and the copy, however short it is.
    const px1 = (2 * halfH) / frame.height;
    const band = Math.max(60, frame.bottom - frame.top) * px1;
    const top = halfH - frame.top * px1;
    const unit = tall ? Math.min(halfW, band * 0.9) : halfH * Math.min(1, (camera.aspect / 1.6) ** 1.6);

    const a = age - 0.05;
    dumbbell.scale.setScalar(unit * (tall ? 0.29 : 0.27));
    dumbbell.position.set(
      halfW * (tall ? -0.44 : 0.05) - px * 0.09,
      (tall ? top - band * 0.3 : halfH * 0.45) + halfH * (drop(a) * 1.3 + gone * 0.75) + Math.sin(age * 0.8) * 0.035 + py * 0.05,
      0,
    );
    dumbbell.rotation.set(0.25 + py * 0.12, -0.72 + Math.sin(age * 0.45) * 0.3 + px * 0.22 + gone * 1.6, 0.42 + Math.sin(age * 0.6) * 0.05 + drop(a) * 1.1);

    const c = age - 0.5;
    second.scale.setScalar(unit * (tall ? 0.19 : 0.18));
    second.position.set(
      halfW * (tall ? -0.34 : 0.14) - px * 0.04,
      (tall ? top - band * 0.71 : halfH * -0.13) + halfH * (drop(c) * 1.6 + gone * 0.35) + Math.sin(age * 0.7 + 2) * 0.03 + py * 0.03,
      -1,
    );
    second.rotation.set(0.35 + py * 0.08, 0.75 + Math.sin(age * 0.4 + 1) * 0.28 + px * 0.16 - gone * 1.2, -0.3 + Math.sin(age * 0.55) * 0.05 - drop(c) * 0.9);

    const b = age - 0.32;
    const swing = 0.05 + 0.2 * Math.exp(-0.75 * Math.max(0, b - 0.6));
    kettlebell.scale.setScalar(unit * (tall ? 0.35 : 0.4));
    kettlebell.position.set(
      halfW * (tall ? 0.5 : 0.65) - px * 0.16,
      (tall ? top : halfH * 0.66) + halfH * (drop(b) * 1.8 - gone * 0.4) + py * 0.09,
      0,
    );
    kettlebell.rotation.set(0.08 + py * 0.1, -0.3 + Math.sin(age * 0.5) * 0.22 + px * 0.3 - gone * 1.4, Math.sin(b * 1.9) * swing);

    const k = kettlebell.scale.x;
    halo.position.set(kettlebell.position.x, kettlebell.position.y - k * 1.7, -2.5);
    halo.scale.setScalar(k * (7.4 + Math.sin(age * 0.7) * 0.3));
    glow.opacity = Math.min(1, Math.max(0, b - fall) * 1.4) * (1 - gone);

    for (let i = 0; i < AIR; i++) {
      const rise = (scatter(i, 1) + age * (0.012 + scatter(i, 2) * 0.02)) % 1;
      const depth = scatter(i, 3) * 5 - 3;
      const left = tall ? -1.1 : -0.35; // leaves the headline side of a wide screen clear
      speck(
        i,
        halfW * (left + scatter(i, 4) * (1.15 - left)) + Math.sin(age * 0.3 + i) * 0.14 - px * (0.1 + depth * 0.04),
        halfH * (rise * 2.3 - 1.15 + gone * 0.4),
        depth,
        Math.sin(rise * Math.PI) * (0.25 + 0.75 * scatter(i, 5)) * (0.7 + 0.3 * Math.sin(age * 1.3 + i * 2)) * Math.min(1, age * 0.6),
      );
    }
    [[dumbbell, a, 0], [kettlebell, b, 1.7], [second, c, 0]].forEach((piece, n) => {
      const [body, clock, below] = piece as [Group, number, number];
      const t = clock - fall;
      const size = body.scale.x;
      for (let j = 0; j < PUFF; j++) {
        const i = AIR + n * PUFF + j;
        const turn = scatter(i, 6) * Math.PI * 2;
        const reach = size * (1 + 1.5 * scatter(i, 7)) * (0.7 + 0.8 * (1 - Math.exp(-2.6 * Math.max(0, t))));
        speck(
          i,
          body.position.x + Math.cos(turn) * reach * 1.25,
          body.position.y - below * size + Math.sin(turn) * reach * 0.7 - Math.max(0, t) * 0.12,
          (scatter(i, 8) - 0.5) * 1.5,
          t > 0 ? Math.exp(-1.15 * t) * (0.4 + 0.6 * scatter(i, 9)) : 0,
        );
      }
    });
    dust.attributes.position.needsUpdate = true;
    dust.attributes.color.needsUpdate = true;
    renderer.render(scene, camera);
  };

  const dispose = () => {
    scene.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) o.geometry.dispose();
    });
    [steel, gold, iron, cap, print, glow, chalk, soft, art, grip, env].forEach((x) => x.dispose());
    renderer.dispose();
  };
  /** Builds the shaders without holding up the page. */
  const warm = () => renderer.compileAsync(scene, camera);
  return { render, resize, dispose, warm };
}
