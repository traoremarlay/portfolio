"use client";

import { useEffect, useRef } from "react";

/* ══ Heat logo — adapté du bloc « Heat map » de Bencho ═══════════
   MIT, bencho.dev/licence.

   A flat, dull grey — until the hand comes. Around the cursor the
   shape turns into a heat map of itself: deep navy in the middle of
   every stroke, through blue, cyan, yellow, orange and red, to a
   pink rim. Right under the pointer the heat opens up and the
   strokes thin, like something melting; leave and it fades back to
   grey.

   Ici la forme est le logo MT. Au repos il reste fidèle au SVG :
   ses 4 blocs collés par les coins, les coins libres à peine
   arrondis. La chaleur, elle, lit une version floutée du logo, et
   c'est là que les blocs fondent ensemble.

   ── A FIELD, THEN A PALETTE ─────────────────────────────
   The logo is drawn once, blurred, into a grey field: bright in the
   thick of a block, fading at its edge. The cursor dims that field
   around it. Every pixel's brightness is then looked up in a
   256-entry table of colours. Blocks close together overlap in the
   field, so they fuse where the heat pools — that is the liquid,
   and nothing animates it but the field.

   ── THE BLUR IS A SHADOW ────────────────────────────────
   ctx.filter is not in every Safari, shadowBlur is. The logo is
   drawn far off the canvas with its shadow thrown back on, so only
   the blurred shadow lands. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ── le logo, en unités du SVG d'origine (526 × 151) ─────────── */
const LOGO_W = 525.272;
const LOGO_H = 150.078;
const C = 75.039; /* un carré */
const LOGO = "M75.039 150.078H0V75.039H75.039V150.078ZM300.155 75.039V0H525.272V75.039H300.155L300.156 150.078H150.078V75.039H300.155ZM150.078 75.039H75.039V0H150.078V75.039Z";

/* Les 4 blocs, avec leurs coins [haut-gauche, haut-droit, bas-droit,
   bas-gauche] : 1 = coin libre, arrondi ; 0 = coin par lequel il
   touche un autre bloc, gardé droit pour que les blocs restent
   collés sans creux au point de contact. */
const BLOCKS: [number, number, number, number, number[]][] = [
  [0, C, C, 2 * C, [1, 0, 1, 1]],
  [C, 0, 2 * C, C, [1, 1, 0, 0]],
  [2 * C, C, 300.156, 2 * C, [0, 0, 1, 1]],
  [300.155, 0, LOGO_W, C, [1, 1, 1, 0]],
];

/* les réglages retenus sur le prototype */
const KNOBS = {
  heat: 60, /* how much heat the cursor brings, 0..100 */
  area: 50, /* how big the patch under the hand is, 0..100 */
  soft: 12, /* how soft the heat field is, 0..100 */
  melt: 70, /* how far the shape follows the melted field under the hand */
  corner: 12, /* how round the free corners are at rest */
};

/* Toutes les distances de l'original sont pensées pour un logo d'à
   peu près 258 px de large (86 % d'un cadre de 300). u les remet à
   l'échelle du logo réel. */
const REF_LOGO = 258;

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

function roundRect(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, r: number, k: number[]) {
  const [tl, tr, br, bl] = k.map((v) => v * r);
  g.moveTo(x0 + tl, y0);
  g.lineTo(x1 - tr, y0);
  if (tr) g.arcTo(x1, y0, x1, y0 + tr, tr);
  g.lineTo(x1, y1 - br);
  if (br) g.arcTo(x1, y1, x1 - br, y1, br);
  g.lineTo(x0 + bl, y1);
  if (bl) g.arcTo(x0, y1, x0, y1 - bl, bl);
  g.lineTo(x0, y0 + tl);
  if (tl) g.arcTo(x0, y0, x0 + tl, y0, tl);
  g.closePath();
}

const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export default function HeatLogo({
  /* largeur du logo en px CSS ; la hauteur suit ses proportions */
  width = 96.287,
  /* le gris au repos, celui du SVG */
  color = "#999999",
  label = "Marlay Traore",
}: {
  width?: number;
  color?: string;
  label?: string;
}) {
  const height = (width * LOGO_H) / LOGO_W;
  /* marge autour du logo pour le halo et la fonte, qui débordent */
  const pad = height * 1.1;
  const shown = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = shown.current;
    if (!canvas) return;
    LUT = LUT ?? table(NEON);
    const GREY = hexRgb(color);
    const u = width / REF_LOGO;
    const zone = (canvas.closest("[data-heat-zone]") as HTMLElement | null) ?? canvas.parentElement!;

    const s = {
      ratio: 1,
      base: document.createElement("canvas"),
      work: document.createElement("canvas"),
      shape: new Uint8ClampedArray(0),
      px: 0.5, py: 0.5, tx: 0.5, ty: 0.5,
      power: 0, want: 0, grow: 0, raf: 0,
    };
    /* Area as a multiplier on every radius the hand has: half at 0,
       as it was at 50, half again at 100 */
    const spread = 0.5 + KNOBS.area / 100;

    /* le logo dans le canvas : à sa place, en px du canvas */
    const place = (g: CanvasRenderingContext2D, dx = 0) => {
      const k = (width * s.ratio) / LOGO_W;
      g.translate(pad * s.ratio + dx, pad * s.ratio);
      g.scale(k, k);
    };

    const build = () => {
      const r = Math.min(2, window.devicePixelRatio || 1);
      s.ratio = r;
      const w = Math.round((width + pad * 2) * r);
      const h = Math.round((height + pad * 2) * r);
      for (const c of [canvas, s.base, s.work]) { c.width = w; c.height = h; }

      /* la forme au repos : les blocs collés, coins libres arrondis */
      const sc = document.createElement("canvas");
      sc.width = w; sc.height = h;
      const sg = sc.getContext("2d", { willReadFrequently: true })!;
      place(sg);
      const rad = (KNOBS.corner / 100) * C * 0.5;
      sg.beginPath();
      for (const [x0, y0, x1, y1, k] of BLOCKS) roundRect(sg, x0, y0, x1, y1, rad, k);
      sg.fillStyle = "#fff";
      sg.fill();
      const px = sg.getImageData(0, 0, w, h).data;
      s.shape = new Uint8ClampedArray(w * h);
      for (let i = 0; i < s.shape.length; i++) s.shape[i] = px[i * 4 + 3];

      /* the field: the logo, blurred, into the base */
      const g = s.base.getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.shadowColor = "transparent";
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      const off = w * 3;
      g.shadowColor = "#fff";
      g.shadowBlur = (6 + (KNOBS.soft / 100) * 16) * r * u;
      g.shadowOffsetX = off;
      g.fillStyle = "#fff";
      g.save();
      place(g, -off);
      /* twice over, so the thick of a block saturates */
      const path = new Path2D(LOGO);
      g.fill(path);
      g.fill(path);
      g.restore();
    };

    /* one frame: base, plus heat at the cursor, through the palette */
    const paint = () => {
      const w = canvas.width, h = canvas.height, r = s.ratio * u;
      const g = s.work.getContext("2d", { willReadFrequently: true })!;
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      g.drawImage(s.base, 0, 0);
      const cx = s.px * w, cy = s.py * h;
      if (s.power > 0.002) {
        const rad = (60 + (KNOBS.heat / 100) * 50) * r * spread;
        const amt = s.power * (0.35 + (KNOBS.heat / 100) * 0.55);
        /* the cursor COOLS the field: a multiply that dims it toward
           the middle of the pointer, so the navy cores open up into
           rings of blue, cyan, yellow and red and the blocks thin
           there — the logo melting under the hand */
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
         it the logo is grey. */
      const R = (95 + (KNOBS.heat / 100) * 55) * r * spread, R2 = R * R, on = s.power;
      const MELT = KNOBS.melt / 100, grow = s.grow;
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
             champ flou (les blocs fondent) ; plus loin, le logo net */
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
      if (s.raf) return;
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

    /* la taille ne change qu'avec la densité de pixels de l'écran */
    const mq = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    const rebuild = () => { build(); paint(); };
    mq.addEventListener?.("change", rebuild);

    build();
    run();
    return () => {
      cancelAnimationFrame(s.raf);
      zone.removeEventListener("pointerenter", enter);
      zone.removeEventListener("pointermove", move);
      zone.removeEventListener("pointerleave", leave);
      mq.removeEventListener?.("change", rebuild);
    };
  }, [width, height, pad, color]);

  return (
    <span className="heat-logo" role="img" aria-label={label} style={{ width, height }}>
      <canvas
        ref={shown}
        aria-hidden="true"
        style={{ left: -pad, top: -pad, width: width + pad * 2, height: height + pad * 2 }}
      />
    </span>
  );
}
