/**
 * Generates public/models/pizza.glb, the only 3D asset of the pizza builder.
 *
 * Every ingredient is modelled in code, so shapes and colours can be tweaked
 * and rebuilt with `npm run models`. Colours live in vertex colours, which keeps
 * the file small. Only the wooden board has a texture, stored inside the file.
 *
 * Units: 1 = 10 cm. The dough is modelled for a medium (32 cm) pizza.
 */
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTTextureWebP } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  MathUtils,
} from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";

const OUT = fileURLToPath(
  new URL("../public/models/pizza.glb", import.meta.url)
);
const TAU = Math.PI * 2;
const { clamp, lerp, smoothstep } = MathUtils;

/* ---------- helpers ---------- */

const random = (() => {
  // Seeded (mulberry32), so every build gives the same file.
  let seed = 7;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
const simplex = new SimplexNoise({ random });
const noise = (x, y, z = 0) => simplex.noise3d(x, y, z);
const fbm = (x, y, z = 0, octaves = 4) => {
  let sum = 0;
  let amplitude = 0.5;
  for (let i = 0; i < octaves; i++) {
    sum += amplitude * noise(x, y, z + i * 17);
    x *= 2.03;
    y *= 2.03;
    amplitude *= 0.5;
  }
  return sum;
};

/** Converts sRGB hex colours to the linear values that glTF expects. */
const rgb = (hex) => new Color(hex);
const mix = (a, b, t) => a.clone().lerp(b, clamp(t, 0, 1));

/**
 * Builds a surface from a (u, v) grid. With `closed`, v wraps around without
 * a seam. `sample` returns { p: [x, y, z], c: Color }.
 */
const surface = (uSegments, vSegments, closed, sample) => {
  const columns = closed ? vSegments : vSegments + 1;
  const position = [];
  const color = [];
  const index = [];

  for (let i = 0; i <= uSegments; i++)
    for (let j = 0; j < columns; j++) {
      const { p, c } = sample(i / uSegments, j / vSegments);
      position.push(...p);
      color.push(c.r, c.g, c.b);
    }
  for (let i = 0; i < uSegments; i++)
    for (let j = 0; j < vSegments; j++) {
      const a = i * columns + j;
      const b = i * columns + ((j + 1) % columns);
      index.push(a, b, a + columns, b, b + columns, a + columns);
    }

  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(position), 3)
  );
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(color), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
};

/**
 * A round slice: walks from the middle of the top, over the edge, to the
 * middle of the bottom. `top` gives the height, `paint` the colour.
 */
const slice = ({ radius, thickness, segments = 28, rings = 9, top, paint }) =>
  surface(rings + 5, segments, true, (u, v) => {
    const angle = v * TAU;
    const step = u * (rings + 5);
    const isTop = step <= rings;
    // Points on the edge are rounded off in three steps, the rest is the flat bottom.
    const edge = [
      [1, 0],
      [1.02, 0.3],
      [1.02, 0.7],
      [0.98, 1],
      [0.001, 1],
    ];
    const [r, depth] = isTop
      ? [Math.max(step / rings, 0.001), 0]
      : edge[Math.round(step - rings) - 1];
    const wobble = 1 + 0.03 * noise(Math.cos(angle) * 1.5, Math.sin(angle) * 1.5, radius * 50);
    const x = Math.cos(angle) * r * radius * wobble;
    const z = Math.sin(angle) * r * radius * wobble;
    const y = top(Math.min(r, 1), angle) + thickness * (1 - depth);
    return { p: [x, y, z], c: paint(Math.min(r, 1), angle, depth) };
  });

/** Sweeps a rounded cross-section along a path in the XZ plane. */
const sweep = ({ path, closed, steps, width, height, sides = 8, paint }) =>
  surface(sides, steps, closed, (u, v) => {
    const [x, z] = path(v);
    const [x1, z1] = path(v - 0.002);
    const [x2, z2] = path(v + 0.002);
    const length = Math.hypot(x2 - x1, z2 - z1) || 1;
    const normal = [(z2 - z1) / length, -(x2 - x1) / length];
    const around = u * TAU;
    // Tapers open ends, so onion strips don't look cut with a saw.
    const taper = closed ? 1 : smoothstep(Math.min(v, 1 - v), -0.02, 0.12);
    const side = Math.cos(around) * width * taper;
    return {
      p: [
        x + normal[0] * side,
        height * (1 + Math.sin(around) * taper),
        z + normal[1] * side,
      ],
      c: paint(Math.cos(around), v),
    };
  });

/**
 * A flat piece with any outline that can be seen whole from its `center`.
 * Rings run from the middle of the top, over a rounded edge, to the bottom.
 */
const slab = ({ outline, center = [0, 0], segments, rings, thickness, sculpt }) => {
  const at = (v) => {
    const t = (v % 1) * outline.length;
    const [x1, y1] = outline[Math.floor(t)];
    const [x2, y2] = outline[Math.ceil(t) % outline.length];
    return [lerp(x1, x2, t % 1), lerp(y1, y2, t % 1)];
  };
  const steps = [
    ...Array.from({ length: rings }, (_, i) => [(i / rings) * 0.93, 1]),
    [0.98, 0.9],
    [1, 0.6],
    [1, 0.3],
    [0.96, 0],
    [0, 0],
  ];
  return surface(steps.length - 1, segments, true, (u, v) => {
    const [reach, height] = steps[Math.round(u * (steps.length - 1))];
    const [ox, oy] = at(v);
    const r = Math.max(reach, 0.002);
    const x = center[0] + (ox - center[0]) * r;
    const z = -(center[1] + (oy - center[1]) * r);
    return sculpt(x, height * thickness, z, r);
  });
};

/* ---------- dough, sauce, cheese, board ---------- */

const RADIUS = 1.6;

// `base`: height of the flat part. `rim`: height of the edge. `width`: edge width.
const CRUSTS = {
  classic: { base: 0.09, rim: 0.27, width: 0.27 },
  thin: { base: 0.045, rim: 0.12, width: 0.2 },
  thick: { base: 0.2, rim: 0.42, width: 0.31 },
};

const doughColors = {
  pale: rgb("#f0cf98"),
  golden: rgb("#d9994c"),
  brown: rgb("#a8652a"),
  char: rgb("#4a2a16"),
};

const dough = ({ base, rim, width }) =>
  surface(44, 200, true, (u, v) => {
    const angle = v * TAU;
    const dx = Math.cos(angle);
    const dz = Math.sin(angle);
    const outline = 1 + 0.012 * noise(dx * 1.2, dz * 1.2, 3) + 0.006 * noise(dx * 5, dz * 5, 9);
    const puff = 1 + 0.17 * noise(dx * 2.4, dz * 2.4, 21) + 0.05 * noise(dx * 5, dz * 5, 40);
    const inner = RADIUS - width;

    let r;
    let y;
    let height = 0; // 0 on the flat part, 1 on top of the rim
    if (u < 0.22) {
      r = (u / 0.22) * inner;
      y = base;
    } else if (u < 0.8) {
      // The rim is an uneven, slightly flattened half circle.
      const t = ((u - 0.22) / 0.58) * Math.PI;
      const crown = base * 0.25 + (rim * puff - base * 0.25) * Math.sin(t) ** 0.7;
      r = inner + (width / 2) * (1 - Math.cos(t));
      y = t < Math.PI / 2 ? Math.max(crown, base * (1 - t / 3)) : crown;
      height = Math.sin(t);
      const bubble = smoothstep(noise(dx * r * 3.4, dz * r * 3.4, 60), 0.2, 0.9);
      y += bubble * 0.045 * height * (rim / 0.27);
    } else {
      const t = (u - 0.8) / 0.2;
      r = RADIUS * lerp(0.985, 0.001, t);
      y = base * 0.25 * (1 - smoothstep(t, 0, 0.25));
    }

    const x = dx * r * outline;
    const z = dz * r * outline;
    const toast = fbm(x * 2.2, z * 2.2, 80) + height * 0.95;
    let c = mix(doughColors.pale, doughColors.golden, smoothstep(toast, 0, 0.75));
    c = mix(c, doughColors.brown, smoothstep(toast, 0.8, 1.3) * 0.8);
    const spots = noise(x * 7, z * 7, 120) + 0.35 * noise(x * 17, z * 17, 140);
    c = mix(c, doughColors.char, smoothstep(spots, 0.55, 0.95) * height * 0.75);
    return { p: [x, y, z], c };
  });

/** A round field of heights, used for sauce and cheese. */
const spread = (rings, segments, sample) =>
  surface(rings, segments, true, (u, v) => {
    const angle = v * TAU;
    const edge =
      1.4 +
      0.03 * noise(Math.cos(angle) * 2, Math.sin(angle) * 2, 200) +
      0.012 * noise(Math.cos(angle) * 9, Math.sin(angle) * 9, 210);
    // More rings near the edge would be wasted, the detail is spread evenly.
    const r = Math.max(u, 0.0005) * edge;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const { y, c } = sample(x, z, u);
    return { p: [x, y, z], c };
  });

// Close to white: the app multiplies it by the colour of the chosen sauce.
const sauce = () =>
  spread(40, 140, (x, z, u) => {
    const n = fbm(x * 4, z * 4, 300);
    return {
      y: 0.012 + n * 0.012 - smoothstep(u, 0.96, 1) * 0.03,
      c: mix(rgb("#ffffff"), rgb("#b8a9a0"), 0.45 - n),
    };
  });

/**
 * The cheese dips under the sauce in places, which leaves melted-looking holes.
 * The app moves the whole layer up for extra cheese and down for no cheese.
 */
const cheese = () => {
  const cream = rgb("#fae2a4");
  const yellow = rgb("#f0bd55");
  const toasted = rgb("#c67a2c");
  const burnt = rgb("#7d431a");
  return spread(84, 260, (x, z, u) => {
    const melt = fbm(x * 2.3, z * 2.3, 400, 5);
    const lumps = noise(x * 6.5, z * 6.5, 430);
    const holes = smoothstep(melt, -0.34, -0.1);
    const y =
      lerp(-0.03, 0.03, holes) +
      Math.max(0, lumps) * 0.022 * holes +
      fbm(x * 11, z * 11, 450, 2) * 0.007 -
      smoothstep(u + 0.05 * noise(x * 4, z * 4, 460), 0.9, 1) * 0.075;
    const heat = noise(x * 3.4, z * 3.4, 500) + 0.5 * noise(x * 9, z * 9, 520);
    let c = mix(yellow, cream, holes * 0.7 + lumps * 0.4 + 0.15);
    c = mix(c, toasted, smoothstep(heat, 0.2, 0.95) * 0.85);
    c = mix(c, burnt, smoothstep(heat, 0.85, 1.25) * 0.75);
    return { y, c };
  });
};

const BOARD_RADIUS = 2.25;

/** The board is the only model with a texture: wood grain needs fine lines. */
const board = () => {
  const profile = [
    [0, 0],
    [2.16, 0],
    [2.2, -0.012],
    [2.235, -0.04],
    [BOARD_RADIUS, -0.08],
    [2.235, -0.13],
    [2.18, -0.16],
    [0, -0.16],
  ];
  const geometry = surface(profile.length - 1, 128, true, (u, v) => {
    const [r, y] = profile[Math.round(u * (profile.length - 1))];
    const angle = v * TAU;
    const reach = Math.max(r, 0.001);
    return {
      p: [Math.cos(angle) * reach, y, Math.sin(angle) * reach],
      c: rgb("#ffffff"),
    };
  });
  const position = geometry.attributes.position;
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    uv[i * 2] = position.getX(i) / (2 * BOARD_RADIUS) + 0.5;
    uv[i * 2 + 1] = position.getZ(i) / (2 * BOARD_RADIUS) + 0.5;
  }
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.deleteAttribute("color");
  return geometry;
};

const woodTexture = (size = 1024) => {
  const light = new Color().setHex(0xd2a672, "srgb-linear");
  const dark = new Color().setHex(0x9a6a3c, "srgb-linear");
  const groove = new Color().setHex(0x4f321c, "srgb-linear");
  const planks = 5;
  const pixels = Buffer.alloc(size * size * 3);
  for (let row = 0; row < size; row++)
    for (let column = 0; column < size; column++) {
      const x = column / size;
      const z = (row / size) * planks;
      const plank = Math.floor(z);
      // Distance to the closest gap between planks, ignoring the outer edges.
      const gap = clamp(Math.round(z), 1, planks - 1);
      const seam = Math.abs(z - gap);
      const warp = noise(x * 1.6 + plank * 7, z * 1.3, 600) * 0.5;
      const rings = 0.5 + 0.5 * Math.sin((z + warp) * 34 + plank * 4);
      const fibre = noise(x * 5, z * 60, 620 + plank);
      const tone = 0.12 + rings * 0.28 + fibre * 0.13 + 0.22 * noise(plank * 3.7, 1.5, 640);
      let c = mix(light, dark, tone);
      c = mix(c, groove, (1 - smoothstep(seam, 0.004, 0.02)) * 0.85);
      const at = (row * size + column) * 3;
      pixels[at] = c.r * 255;
      pixels[at + 1] = c.g * 255;
      pixels[at + 2] = c.b * 255;
    }
  return sharp(pixels, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality: 72 })
    .toBuffer();
};

/* ---------- toppings ---------- */

const pepperoni = () => {
  const meat = rgb("#b2361f");
  const deep = rgb("#7c1c12");
  const fat = rgb("#e08a63");
  return slice({
    radius: 0.2,
    thickness: 0.022,
    segments: 36,
    rings: 12,
    // Slices curl up at the edge in the oven.
    top: (r, a) => 0.03 * r ** 4 * (1 + 0.5 * Math.sin(a * 3 + 1)),
    paint: (r, a, depth) => {
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      let c = mix(meat, deep, 0.35 + 0.5 * noise(x * 2, z * 2, 700));
      c = mix(c, fat, smoothstep(noise(x * 6, z * 6, 710), 0.35, 0.7) * 0.7);
      return mix(c, deep, smoothstep(r, 0.8, 1) * 0.75 + depth * 0.4);
    },
  });
};

const tomatoes = () => {
  const skin = rgb("#c3200f");
  const flesh = rgb("#e8553a");
  const gel = rgb("#f08a4b");
  const seed = rgb("#f7dda0");
  return slice({
    radius: 0.135,
    thickness: 0.05,
    segments: 36,
    rings: 12,
    top: (r, a) => -0.01 * smoothstep(Math.cos(a * 3), 0, 0.6) * (r > 0.2 && r < 0.8 ? 1 : 0),
    paint: (r, a, depth) => {
      if (depth > 0) return skin;
      const chamber =
        smoothstep(Math.cos(a * 3), -0.2, 0.25) * smoothstep(r, 0.18, 0.3) * (1 - smoothstep(r, 0.68, 0.8));
      let c = mix(flesh, gel, chamber);
      const seeds = Math.cos(a * 15) > 0.55 && r > 0.4 && r < 0.62;
      if (seeds && chamber > 0.6) c = seed;
      return mix(c, skin, smoothstep(r, 0.84, 0.96));
    },
  });
};

const jalapenos = () => {
  const skin = rgb("#2f6b1c");
  const flesh = rgb("#a9c65a");
  const pale = rgb("#e6eab0");
  const hollow = rgb("#6f9336");
  return slice({
    radius: 0.105,
    thickness: 0.03,
    segments: 36,
    rings: 12,
    top: (r, a) => -0.014 * smoothstep(Math.cos(a * 3), 0, 0.5) * (r > 0.25 && r < 0.7 ? 1 : 0),
    paint: (r, a, depth) => {
      if (depth > 0) return skin;
      const chamber =
        smoothstep(Math.cos(a * 3), -0.1, 0.3) * smoothstep(r, 0.2, 0.3) * (1 - smoothstep(r, 0.62, 0.72));
      let c = mix(mix(pale, flesh, r), hollow, chamber);
      if (Math.cos(a * 12) > 0.5 && r > 0.35 && r < 0.55 && chamber > 0.6) c = rgb("#fbf6d8");
      return mix(c, skin, smoothstep(r, 0.82, 0.95));
    },
  });
};

const olives = () => {
  const skin = rgb("#1d1a20");
  const flesh = rgb("#5a4650");
  return sweep({
    path: (v) => [Math.cos(v * TAU) * 0.062, Math.sin(v * TAU) * 0.062],
    closed: true,
    steps: 24,
    width: 0.031,
    height: 0.026,
    sides: 10,
    paint: (side) => mix(flesh, skin, smoothstep(Math.abs(side), 0.1, 0.8)),
  });
};

const peppers = () => {
  const outside = rgb("#2f7a24");
  const inside = rgb("#a5cc62");
  return sweep({
    // Bell peppers have four lobes.
    path: (v) => {
      const r = 0.17 * (1 + 0.13 * Math.cos(v * TAU * 4));
      return [Math.cos(v * TAU) * r, Math.sin(v * TAU) * r * 0.92];
    },
    closed: true,
    steps: 56,
    width: 0.017,
    height: 0.026,
    paint: (side) => mix(outside, inside, smoothstep(-side, -0.4, 0.5)),
  });
};

const onions = () => {
  const purple = rgb("#8b2a5e");
  const white = rgb("#f1dfe6");
  return sweep({
    path: (v) => {
      const a = lerp(-0.15, 1.15, v) * Math.PI;
      return [Math.cos(a) * 0.2, Math.sin(a) * 0.15 - 0.07];
    },
    closed: false,
    steps: 30,
    width: 0.014,
    height: 0.02,
    paint: (side) => mix(white, purple, smoothstep(side, -0.5, 0.6)),
  });
};

const mushrooms = () => {
  const flesh = rgb("#efe0c4");
  const brown = rgb("#9a7550");
  const gills = rgb("#6d4b34");
  // Half of the outline of a sliced mushroom, mirrored below.
  const half = [
    [0, 0.13], [0.05, 0.124], [0.1, 0.1], [0.135, 0.06], [0.15, 0.01],
    [0.14, -0.022], [0.11, -0.03], [0.07, -0.018], [0.042, -0.012],
    [0.038, -0.06], [0.044, -0.11], [0.03, -0.132], [0, -0.136],
  ];
  const points = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
  return slab({
    outline: points,
    center: [0, 0.03],
    segments: 72,
    rings: 7,
    thickness: 0.03,
    sculpt: (x, y, z, r) => {
      const up = -z;
      const cap = smoothstep(up, -0.035, -0.02);
      let c = mix(flesh, brown, smoothstep(r, 0.82, 1) * 0.85);
      c = mix(c, brown, 0.12 + 0.18 * noise(x * 14, z * 14, 780));
      // Darker gills run along the lower side of the cap.
      const gill = cap * (1 - smoothstep(up, -0.004, 0.012)) * smoothstep(Math.abs(x), 0.04, 0.06);
      c = mix(c, gills, gill * 0.8);
      return { p: [x, y + 1.6 * x * x, z], c };
    },
  });
};

const ham = () => {
  const pink = rgb("#ee9d93");
  const rosy = rgb("#cf6a63");
  const fat = rgb("#fbdcd0");
  // Two skins of a soft, wavy square that meet at the edge.
  return surface(20, 40, true, (u, v) => {
    const side = u < 0.5 ? 1 : -1;
    const r = Math.max(1 - Math.abs(u * 2 - 1), 0.002);
    const angle = v * TAU;
    const square = 0.15 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))) ** 0.75;
    const reach = square * (1 + 0.1 * noise(Math.cos(angle) * 2, Math.sin(angle) * 2, 800));
    const x = Math.cos(angle) * reach * r;
    const z = Math.sin(angle) * reach * r * 0.8;
    const fold = 0.026 * Math.sin(x * 24 + 1) + 0.014 * noise(x * 8, z * 8, 810);
    let c = mix(pink, rosy, 0.35 + 0.5 * noise(x * 12, z * 12, 820));
    c = mix(c, fat, smoothstep(noise(x * 9, z * 26, 830), 0.3, 0.75) * 0.7);
    c = mix(c, rosy, smoothstep(r, 0.82, 1) * 0.6);
    return { p: [x, 0.04 + fold + side * 0.011 * Math.sqrt(1 - r * r), z], c };
  });
};

const pineapple = () => {
  const yellow = rgb("#f8cf3f");
  const deep = rgb("#e2a01c");
  const grilled = rgb("#93541a");
  const arc = (r, from, to, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = lerp(from, to, i / n);
      return [Math.sin(a) * r, Math.cos(a) * r - 0.17];
    });
  return slab({
    outline: [...arc(0.27, -0.42, 0.42, 14), ...arc(0.1, 0.42, -0.42, 8)],
    center: [0, 0.02],
    segments: 60,
    rings: 7,
    thickness: 0.06,
    sculpt: (x, y, z) => {
      const fibres = noise(Math.atan2(x, 0.17 - z) * 16, z * 6, 900);
      let c = mix(yellow, deep, 0.35 + fibres * 0.5);
      const outer = Math.hypot(x, 0.17 - z);
      c = mix(c, grilled, smoothstep(outer, 0.235, 0.28) * 0.75);
      return { p: [x, y + 0.006 * fibres, z], c };
    },
  });
};

const basil = () => {
  const green = rgb("#2f7d23");
  const dark = rgb("#1b4f15");
  const vein = rgb("#86b45a");
  return surface(18, 14, false, (u, v) => {
    const across = v * 2 - 1;
    const width = 0.13 * Math.sin(Math.PI * u ** 0.8) ** 0.75 + 0.002;
    const x = across * width;
    const z = (u - 0.5) * 0.42;
    const ribs = Math.abs(Math.sin((u * 7 - Math.abs(across) * 1.4) * Math.PI));
    const y =
      0.03 + 0.055 * Math.abs(across) ** 1.5 + 0.035 * Math.sin(u * Math.PI) - 0.04 * u * u + 0.008 * ribs * Math.abs(across);
    let c = mix(green, dark, 0.3 + 0.5 * noise(x * 10, z * 10, 950));
    c = mix(c, vein, (1 - smoothstep(ribs, 0, 0.22)) * 0.45);
    c = mix(c, vein, (1 - smoothstep(Math.abs(across), 0, 0.12)) * 0.8);
    return { p: [x, y, z], c };
  });
};

/* ---------- export ---------- */

const models = {
  board: { geometry: board(), roughness: 0.7, texture: await woodTexture() },
  dough: {
    geometry: dough(CRUSTS.classic),
    morphs: { thin: dough(CRUSTS.thin), thick: dough(CRUSTS.thick) },
    roughness: 0.82,
  },
  sauce: { geometry: sauce(), roughness: 0.35 },
  cheese: { geometry: cheese(), roughness: 0.42 },
  pepperoni: { geometry: pepperoni(), roughness: 0.38 },
  ham: { geometry: ham(), roughness: 0.5 },
  mushrooms: { geometry: mushrooms(), roughness: 0.65 },
  olives: { geometry: olives(), roughness: 0.2 },
  onions: { geometry: onions(), roughness: 0.35 },
  peppers: { geometry: peppers(), roughness: 0.28 },
  tomatoes: { geometry: tomatoes(), roughness: 0.25 },
  jalapenos: { geometry: jalapenos(), roughness: 0.3 },
  pineapple: { geometry: pineapple(), roughness: 0.4 },
  basil: { geometry: basil(), roughness: 0.55, doubleSided: true },
};

const doc = new Document();
const webp = doc.createExtension(EXTTextureWebP);
const buffer = doc.createBuffer();
const scene = doc.createScene("pizza");
const accessor = (array, type) =>
  doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
const difference = (a, b) => a.map((value, i) => value - b[i]);

for (const [name, { geometry, morphs = {}, roughness, texture, doubleSided = false }] of Object.entries(models)) {
  const { position, normal, color, uv } = geometry.attributes;
  const material = doc
    .createMaterial(name)
    .setRoughnessFactor(roughness)
    .setMetallicFactor(0)
    .setDoubleSided(doubleSided);
  const primitive = doc
    .createPrimitive()
    .setMaterial(material)
    .setIndices(accessor(new Uint32Array(geometry.index.array), "SCALAR"))
    .setAttribute("POSITION", accessor(position.array, "VEC3"))
    .setAttribute("NORMAL", accessor(normal.array, "VEC3"));

  if (color) primitive.setAttribute("COLOR_0", accessor(color.array, "VEC3"));
  if (uv) primitive.setAttribute("TEXCOORD_0", accessor(uv.array, "VEC2"));
  if (texture) {
    webp.setRequired(true);
    material.setBaseColorTexture(
      doc.createTexture(name).setImage(texture).setMimeType("image/webp")
    );
  }

  for (const [target, morph] of Object.entries(morphs))
    primitive.addTarget(
      doc
        .createPrimitiveTarget(target)
        .setAttribute("POSITION", accessor(difference(morph.attributes.position.array, position.array), "VEC3"))
        .setAttribute("NORMAL", accessor(difference(morph.attributes.normal.array, normal.array), "VEC3"))
    );

  const mesh = doc
    .createMesh(name)
    .addPrimitive(primitive)
    .setWeights(Object.keys(morphs).map(() => 0))
    .setExtras({ targetNames: Object.keys(morphs) });
  scene.addChild(doc.createNode(name).setMesh(mesh));
}

await MeshoptEncoder.ready;
await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: "medium", quantizeColor: 8 }));
await mkdir(dirname(OUT), { recursive: true });

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
await io.write(OUT, doc);

for (const mesh of doc.getRoot().listMeshes()) {
  const [primitive] = mesh.listPrimitives();
  console.log(mesh.getName().padEnd(12), primitive.getIndices().getCount() / 3, "triangles");
}
