"use client";

import { useEffect, type RefObject } from "react";

/* ══ Heat map — adapté du bloc « Heat map » de Bencho ═════════════
   MIT, bencho.dev/licence.

   A flat, dull grey — until the hand comes. Around the cursor the
   shape turns into a heat map of itself: deep navy in the middle of
   every stroke, through blue, cyan, yellow, orange and red, to a
   pink rim. Right under the pointer the heat opens up and the
   strokes thin, like something melting; leave and it fades back to
   grey.

   Ce fichier est le moteur, sans forme : HeatLogo lui donne le logo
   MT, HeatText un mot du menu. Chacun fournit deux dessins — la
   forme nette au repos, et la forme qui nourrit le champ flou.

   ── A FIELD, THEN A PALETTE ─────────────────────────────
   The shape is drawn once, blurred, into a grey field: bright in the
   thick of a stroke, fading at its edge. The cursor dims that field
   around it. Every pixel's brightness is then looked up in a
   256-entry table of colours. Strokes close together overlap in the
   field, so they fuse where the heat pools — that is the liquid,
   and nothing animates it but the field.

   ── THE BLUR IS A SHADOW ────────────────────────────────
   ctx.filter is not in every Safari, shadowBlur is. The shape is
   drawn far off the canvas with its shadow thrown back on, so only
   the blurred shadow lands. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* the palette, rim (0) to core (1); below the floor it is the card.
   Neon is the heat camera: a pink rim through red, yellow and cyan
   to a navy core. */
type Stops = [number, [number, number, number]][];
const NEON: Stops = [
  [0.0, [255, 150, 225]],
  [0.1, [255, 90, 190]],
  [0.2, [255, 50, 60]],
  [0.32, [255, 150, 40]],
  [0.42, [255, 228, 100]],
  [0.54, [120, 215, 255]],
  [0.68, [40, 120, 245]],
  [0.84, [12, 44, 150]],
  [1.0, [6, 18, 80]],
];
const FLOOR = 34;
function table(STOPS: Stops) {
  const t = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    if (i < FLOOR) continue; /* under the floor: nothing, so the card shows through */
    const u = (i - FLOOR) / (255 - FLOOR);
    let k = 0;
    while (k < STOPS.length - 2 && u > STOPS[k + 1][0]) k++;
    const [u0, c0] = STOPS[k];
    const [u1, c1] = STOPS[k + 1];
    const f = clamp((u - u0) / (u1 - u0), 0, 1);
    for (let c = 0; c < 3; c++) t[i * 4 + c] = c0[c] + (c1[c] - c0[c]) * f;
    /* the rim fades in over the first stretch, so the pink is a
       glow at the edge rather than a hard line */
    t[i * 4 + 3] = 255 * clamp((i - FLOOR) / 26, 0, 1);
  }
  return t;
}
let LUT: Uint8ClampedArray | null = null;
/* la table Neon, partagée avec le preloader */
export function neonLut() {
  LUT = LUT ?? table(NEON);
  return LUT;
}

export type HeatOptions = {
  /* taille de la forme en px CSS, et marge autour pour le halo */
  width: number;
  height: number;
  pad: number;
  /* échelle de l'effet : 1 = un logo de 258 px de large dans l'original */
  u: number;
  /* échelle du flou du champ, si elle doit différer (texte fin) */
  fieldU?: number;
  /* gris au repos */
  color: string;
  /* dessine la forme dans un contexte déjà placé (origine = coin haut-gauche
     de la forme, 1 unité = 1 px CSS). "rest" : la silhouette nette ;
     "field" : ce qui sera flouté pour la chaleur */
  draw: (g: CanvasRenderingContext2D, kind: "rest" | "field") => void;
  heat?: number; /* how much heat the cursor brings, 0..100 */
  area?: number; /* how big the patch under the hand is, 0..100 */
  soft?: number; /* how soft the heat field is, 0..100 */
  melt?: number; /* how far the shape follows the melted field under the hand */
  /* attendre une police avant de dessiner */
  ready?: Promise<unknown>;
  /* l'élément qui déclenche la chaleur ; par défaut [data-heat-zone] le plus proche */
  zone?: () => HTMLElement | null;
  /* plafond de densité de pixels : les grandes formes (le titre de la
     page About) restent fluides en le baissant */
  maxRatio?: number;
};

const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export function useHeat(ref: RefObject<HTMLCanvasElement | null>, o: HeatOptions) {
  const { width, height, pad, u, color } = o;
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    LUT = LUT ?? table(NEON);
    const heat = o.heat ?? 60, area = o.area ?? 50, soft = o.soft ?? 12, melt = o.melt ?? 70;
    const GREY = hexRgb(color);
    const zone = o.zone?.() ?? (canvas.closest("[data-heat-zone]") as HTMLElement | null) ?? canvas.parentElement!;

    const s = {
      ratio: 1,
      base: document.createElement("canvas"),
      work: document.createElement("canvas"),
      shape: new Uint8ClampedArray(0),
      px: 0.5, py: 0.5, tx: 0.5, ty: 0.5,
      power: 0, want: 0, grow: 0, raf: 0, live: true,
    };
    /* Area as a multiplier on every radius the hand has: half at 0,
       as it was at 50, half again at 100 */
    const spread = 0.5 + area / 100;

    const build = () => {
      const r = Math.min(o.maxRatio ?? 2, window.devicePixelRatio || 1);
      s.ratio = r;
      const w = Math.round((width + pad * 2) * r);
      const h = Math.round((height + pad * 2) * r);
      for (const c of [canvas, s.base, s.work]) { c.width = w; c.height = h; }

      /* la forme au repos, nette */
      const sc = document.createElement("canvas");
      sc.width = w; sc.height = h;
      const sg = sc.getContext("2d", { willReadFrequently: true })!;
      sg.setTransform(r, 0, 0, r, pad * r, pad * r);
      sg.fillStyle = "#fff";
      o.draw(sg, "rest");
      const px = sg.getImageData(0, 0, w, h).data;
      s.shape = new Uint8ClampedArray(w * h);
      for (let i = 0; i < s.shape.length; i++) s.shape[i] = px[i * 4 + 3];

      /* the field: the shape, blurred, into the base */
      const g = s.base.getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.shadowColor = "transparent";
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      const off = w * 3;
      g.shadowColor = "#fff";
      g.shadowBlur = (6 + (soft / 100) * 16) * r * (o.fieldU ?? u);
      g.shadowOffsetX = off;
      g.fillStyle = "#fff";
      /* twice over, so the thick of a stroke saturates */
      for (let n = 0; n < 2; n++) {
        g.setTransform(r, 0, 0, r, pad * r - off, pad * r);
        o.draw(g, "field");
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
    };

    /* one frame: base, plus heat at the cursor, through the palette */
    const paint = () => {
      const w = canvas.width, h = canvas.height, r = s.ratio * u;
      if (!w || !h) return;
      const g = s.work.getContext("2d", { willReadFrequently: true })!;
      g.globalCompositeOperation = "source-over";
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      g.drawImage(s.base, 0, 0);
      const cx = s.px * w, cy = s.py * h;
      if (s.power > 0.002) {
        const rad = (60 + (heat / 100) * 50) * r * spread;
        const amt = s.power * (0.35 + (heat / 100) * 0.55);
        /* the cursor COOLS the field: a multiply that dims it toward
           the middle of the pointer, so the navy cores open up into
           rings of blue, cyan, yellow and red and the strokes thin
           there — the shape melting under the hand */
        g.globalCompositeOperation = "multiply";
        const cool = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const v = (k: number) => Math.round(255 * (1 - amt * k));
        cool.addColorStop(0, `rgb(${v(1)},${v(1)},${v(1)})`);
        cool.addColorStop(0.45, `rgb(${v(0.6)},${v(0.6)},${v(0.6)})`);
        cool.addColorStop(1, "rgb(255,255,255)");
        g.fillStyle = cool;
        g.fillRect(0, 0, w, h);
      }
      const src = g.getImageData(0, 0, w, h).data;
      const ctx = canvas.getContext("2d")!;
      const out = ctx.createImageData(w, h);
      const d = out.data, L = LUT!, SH = s.shape;
      /* the reveal: how much heat map each pixel shows, a soft disc
         around the cursor scaled by how present the hand is. Outside
         it the shape is grey. */
      const R = (95 + (heat / 100) * 55) * r * spread, R2 = R * R, on = s.power;
      const MELT = melt / 100, grow = s.grow;
      const [G0, G1, G2] = GREY;
      for (let y = 0, i = 0, p = 0; y < h; y++) {
        const dy2 = (y - cy) * (y - cy);
        for (let x = 0; x < w; x++, i += 4, p++) {
          const f = src[i], v = f * 4;
          let m = 0;
          if (on > 0.002) {
            const q = ((x - cx) * (x - cx) + dy2) / R2;
            if (q < 1) { const t = 1 - q; m = on * t * t * (3 - 2 * t); }
          }
          const ga = SH[p] * grow;
          if (m <= 0) { d[i] = G0; d[i + 1] = G1; d[i + 2] = G2; d[i + 3] = ga; continue; }
          /* Fonte : près du centre de la main, la silhouette suit le
             champ flou (ça fond) ; plus loin, la forme nette */
          const k = 1 - m, mt = MELT * m;
          const ha = SH[p] * (1 - mt) + L[v + 3] * mt;
          d[i] = G0 * k + L[v] * m;
          d[i + 1] = G1 * k + L[v + 1] * m;
          d[i + 2] = G2 * k + L[v + 2] * m;
          d[i + 3] = ga * k + ha * m;
        }
      }
      ctx.putImageData(out, 0, 0);
    };

    /* the loop runs only while something is moving */
    const run = () => {
      if (s.raf || !s.live) return;
      let prev = performance.now();
      const step = (t: number) => {
        const dt = Math.min(0.05, (t - prev) / 1000);
        prev = t;
        const k = 1 - Math.pow(0.002, dt);
        s.px += (s.tx - s.px) * k;
        s.py += (s.ty - s.py) * k;
        s.power += (s.want - s.power) * (1 - Math.pow(0.01, dt));
        s.grow = Math.min(1, s.grow + dt / 0.9);
        paint();
        const still = s.grow >= 1 && Math.abs(s.want - s.power) < 0.004 && Math.abs(s.tx - s.px) < 0.001 && Math.abs(s.ty - s.py) < 0.001;
        if (still && s.want === 0) s.power = 0;
        s.raf = still ? 0 : requestAnimationFrame(step);
        if (still) paint();
      };
      s.raf = requestAnimationFrame(step);
    };

    const aim = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      s.tx = (e.clientX - b.left) / b.width;
      s.ty = (e.clientY - b.top) / b.height;
    };
    const enter = (e: PointerEvent) => { aim(e); s.px = s.tx; s.py = s.ty; s.want = 1; run(); };
    const move = (e: PointerEvent) => { aim(e); s.want = 1; run(); };
    const leave = () => { s.want = 0; run(); };
    zone.addEventListener("pointerenter", enter);
    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", leave);

    const rebuild = () => { build(); paint(); };
    const mq = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    mq.addEventListener?.("change", rebuild);

    (o.ready ?? Promise.resolve()).then(() => {
      if (!s.live) return;
      build();
      run();
    });
    return () => {
      s.live = false;
      cancelAnimationFrame(s.raf);
      zone.removeEventListener("pointerenter", enter);
      zone.removeEventListener("pointermove", move);
      zone.removeEventListener("pointerleave", leave);
      mq.removeEventListener?.("change", rebuild);
    };
    // the drawing depends only on these; o.draw is recreated each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, pad, u, o.fieldU, color]);
}
