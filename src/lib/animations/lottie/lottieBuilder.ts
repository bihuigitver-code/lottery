export type LottieColor = [number, number, number, number];

export function hexToLottieColor(hex: string, alpha = 1): LottieColor {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [Number(r.toFixed(4)), Number(g.toFixed(4)), Number(b.toFixed(4)), alpha];
}

export interface Keyframe1D {
  t: number;
  v: number;
}

export interface Keyframe2D {
  t: number;
  x: number;
  y: number;
}

export function anim1D(frames: Keyframe1D[]) {
  if (frames.length <= 1) {
    return { a: 0, k: frames[0]?.v ?? 0 };
  }
  return {
    a: 1,
    k: frames.map((f, idx) =>
      idx === frames.length - 1
        ? { t: f.t, s: [f.v] }
        : {
            t: f.t,
            s: [f.v],
            i: { x: [0.42], y: [1] },
            o: { x: [0.58], y: [0] },
          }
    ),
  };
}

export function anim2D(frames: Keyframe2D[], isScale = false) {
  const z = isScale ? 100 : 0;
  if (frames.length <= 1) {
    const f = frames[0] ?? { x: 0, y: 0 };
    return { a: 0, k: [f.x, f.y, z] };
  }
  const iEasing = isScale
    ? { x: [0.42, 0.42, 0.42], y: [1, 1, 1] }
    : { x: 0.42, y: 1 };
  const oEasing = isScale
    ? { x: [0.58, 0.58, 0.58], y: [0, 0, 0] }
    : { x: 0.58, y: 0 };
  return {
    a: 1,
    k: frames.map((f, idx) =>
      idx === frames.length - 1
        ? { t: f.t, s: [f.x, f.y, z] }
        : {
            t: f.t,
            s: [f.x, f.y, z],
            i: iEasing,
            o: oEasing,
          }
    ),
  };
}

export function staticTransform(
  px = 0,
  py = 0,
  ax = 0,
  ay = 0,
  r = 0,
  sx = 100,
  sy = 100,
  o = 100
) {
  return {
    o: { a: 0, k: o },
    r: { a: 0, k: r },
    p: { a: 0, k: [px, py, 0] },
    a: { a: 0, k: [ax, ay, 0] },
    s: { a: 0, k: [sx, sy, 100] },
  };
}

export function shapeEllipse(
  nm: string,
  cx: number,
  cy: number,
  w: number,
  h: number
) {
  return {
    ty: "el",
    d: 1,
    s: { a: 0, k: [w, h] },
    p: { a: 0, k: [cx, cy] },
    nm,
  };
}

export function shapeRect(
  nm: string,
  cx: number,
  cy: number,
  w: number,
  h: number,
  radius = 0
) {
  return {
    ty: "rc",
    d: 1,
    s: { a: 0, k: [w, h] },
    p: { a: 0, k: [cx, cy] },
    r: { a: 0, k: radius },
    nm,
  };
}

export function shapePath(
  nm: string,
  vertices: [number, number][],
  closed = true,
  inTangents?: [number, number][],
  outTangents?: [number, number][]
) {
  const zeros = vertices.map(() => [0, 0]);
  return {
    ty: "sh",
    d: 1,
    ks: {
      a: 0,
      k: {
        i: inTangents ?? zeros,
        o: outTangents ?? zeros,
        v: vertices,
        c: closed,
      },
    },
    nm,
  };
}

export function shapeFill(nm: string, hex: string, opacity = 100) {
  return {
    ty: "fl",
    c: { a: 0, k: hexToLottieColor(hex, 1) },
    o: { a: 0, k: opacity },
    r: 1,
    nm,
  };
}

export function shapeStroke(
  nm: string,
  hex: string,
  width: number,
  opacity = 100
) {
  return {
    ty: "st",
    c: { a: 0, k: hexToLottieColor(hex, 1) },
    o: { a: 0, k: opacity },
    w: { a: 0, k: width },
    lc: 2,
    lj: 2,
    ml: 4,
    nm,
  };
}

export function shapeGroup(nm: string, items: unknown[], transform = staticTransform()) {
  return {
    ty: "gr",
    it: [...items, { ty: "tr", ...transform }],
    nm,
  };
}

export function shapeLayer(
  ind: number,
  nm: string,
  shapes: unknown[],
  ks: Record<string, unknown>,
  op = 180,
  parent?: number
) {
  return {
    ddd: 0,
    ind,
    ty: 4,
    nm,
    ...(parent !== undefined ? { parent } : {}),
    sr: 1,
    ks,
    ao: 0,
    shapes,
    ip: 0,
    op,
    st: 0,
    bm: 0,
  };
}

export function nullLayer(
  ind: number,
  nm: string,
  ks: Record<string, unknown>,
  op = 180,
  parent?: number
) {
  return {
    ddd: 0,
    ind,
    ty: 3,
    nm,
    ...(parent !== undefined ? { parent } : {}),
    sr: 1,
    ks,
    ao: 0,
    ip: 0,
    op,
    st: 0,
    bm: 0,
  };
}
