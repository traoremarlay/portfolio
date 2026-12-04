"use client";

import { useEffect, useRef } from "react";
import { neonLut } from "./heat";

/* ══ Preloader heat map ═════════════════════════════════════════
   Le moteur Heat map (heat.ts, d'après Bencho, MIT), piloté par une
   « main » virtuelle au lieu de la souris :
   1. une main passe sur le logo de gauche à droite, avec exactement
      la physique du survol (la chaleur la suit avec retard, monte et
      retombe en douceur) ;
   2. chaque bloc naît en goutte de chaleur là où la main le touche,
      puis glisse, gonfle et s'aplatit jusqu'à son rectangle — les
      gouttes proches se soudent dans le champ flou, le logo se forme
      comme un liquide ;
   3. la main s'en va, la chaleur retombe, le logo refroidit en gris
      net (son repos) ;
   4. il s'efface sur place, puis le blanc s'efface sur la page.
   ~3 s en tout. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const out = (t: number) => 1 - Math.pow(1 - t, 3);
const smooth = (t: number) => t * t * (3 - 2 * t);
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);

/* ── le logo, en unités du SVG d'origine ── */
const LOGO_W = 525.272, LOGO_H = 150.078, C = 75.039;
const BLOCKS: [number, number, number, number, number[]][] = [
  [C, 0, 2 * C, C, [1, 1, 0, 0]],            /* carré du haut */
  [0, C, C, 2 * C, [1, 0, 1, 1]],            /* carré bas-gauche */
  [2 * C, C, 300.156, 2 * C, [0, 0, 1, 1]],  /* rectangle du bas */
  [300.155, 0, LOGO_W, C, [1, 1, 1, 0]],     /* grand bloc */
];
const CORNER = 12;
const GREY = [153, 153, 153];

function rrect(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, r: number, k: number[]) {
  const [tl, tr, br, bl] = k.map((v) => v * r);
  g.beginPath();
  g.moveTo(x0 + tl, y0);
  g.lineTo(x1 - tr, y0); if (tr) g.arcTo(x1, y0, x1, y0 + tr, tr);
  g.lineTo(x1, y1 - br); if (br) g.arcTo(x1, y1, x1 - br, y1, br);
  g.lineTo(x0 + bl, y1); if (bl) g.arcTo(x0, y1, x0, y1 - bl, bl);
  g.lineTo(x0, y0 + tl); if (tl) g.arcTo(x0, y0, x0 + tl, y0, tl);
  g.closePath();
}

/* ── la main virtuelle : [temps, x, y] en fractions du logo ── */
const PATH: [number, number, number][] = [
  [0.0, -0.3, 0.85],
  [0.35, 0.08, 0.62],
  [0.75, 0.3, 0.28],
  [1.15, 0.52, 0.72],
  [1.55, 0.8, 0.3],
  [1.95, 1.05, 0.45],
  [2.3, 1.35, 0.55],
];
const LEAVE = 1.9;   /* la main s'en va : la chaleur retombe */
const SETTLE = 2.75; /* le logo est gris, au repos */
const FADE: [number, number] = [2.85, 3.55]; /* le logo s'efface sur place */
const END = FADE[1] + 0.5;                   /* le blanc s'efface sur la page */
const SPEED = 1.4;                           /* tout accéléré d'un bloc : ~3 s */

/* Catmull-Rom : une courbe douce qui passe par les points */
function hand(t: number): [number, number] {
  let i = 0;
  while (i < PATH.length - 2 && t > PATH[i + 1][0]) i++;
  const p0 = PATH[Math.max(0, i - 1)], p1 = PATH[i], p2 = PATH[i + 1], p3 = PATH[Math.min(PATH.length - 1, i + 2)];
  const f = clamp((t - p1[0]) / (p2[0] - p1[0]), 0, 1), f2 = f * f, f3 = f2 * f;
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3);
  return [cr(p0[1], p1[1], p2[1], p3[1]), cr(p0[2], p1[2], p2[2], p3[2])];
}
/* centres et demi-largeurs des blocs, en fractions du logo */
const CENTRES = BLOCKS.map(([x0, y0, x1, y1]) => [((x0 + x1) / 2) / LOGO_W, ((y0 + y1) / 2) / LOGO_H, ((x1 - x0) / 2) / LOGO_W]);

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const veil = useRef<HTMLDivElement>(null);
  const shown = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = shown.current, bg = veil.current;
    if (!cv || !bg) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }
    const LUT = neonLut();
    const base = document.createElement("canvas"), work = document.createElement("canvas"), sc = document.createElement("canvas");

    /* le logo au centre, grand */
    const W = Math.min(286, innerWidth * 0.62), H = (W * LOGO_H) / LOGO_W, PAD = H * 1.1;
    const ratio = Math.min(2, devicePixelRatio || 1), u = W / 258;
    const cw = Math.round((W + PAD * 2) * ratio), ch = Math.round((H + PAD * 2) * ratio);
    for (const c of [cv, base, work, sc]) { c.width = cw; c.height = ch; }
    cv.style.width = `${W + PAD * 2}px`;
    cv.style.height = `${H + PAD * 2}px`;

    const seeds: ([number, number] | undefined)[] = [];
    const [hx, hy] = hand(0);
    const sim = { t: 0, px: hx, py: hy, power: 0, touched: [null, null, null, null] as (number | null)[] };

    /* Morphing : un bloc naît en goutte ronde là où la main l'a
       touché, puis glisse vers sa place en s'étirant et en s'aplatissant
       jusqu'au rectangle. "rest" = la forme nette ; "field" = à flouter. */
    const shape = (g: CanvasRenderingContext2D, a: number[]) => {
      const k = W / LOGO_W;
      for (let i = 0; i < 4; i++) {
        if (a[i] <= 0) continue;
        const [x0, y0, x1, y1, c] = BLOCKS[i];
        const [sx, sy] = seeds[i] ?? [(x0 + x1) / 2, (y0 + y1) / 2];
        const e = out(a[i]);                   /* position et taille */
        const sq = smooth(seg(a[i], 0.35, 1)); /* le rond devient carré, plus tard */
        const d0 = C * 0.28;                    /* la goutte de départ */
        const cx = sx + ((x0 + x1) / 2 - sx) * e, cy = sy + ((y0 + y1) / 2 - sy) * e;
        const w = d0 + (x1 - x0 - d0) * e, h = d0 + (y1 - y0 - d0) * e;
        const rEnd = (CORNER / 100) * C * 0.5, round = Math.min(w, h) / 2;
        g.save();
        g.globalAlpha = Math.min(1, a[i] * 6);
        g.translate(PAD * ratio, PAD * ratio);
        g.scale(k * ratio, k * ratio);
        if (sq >= 1) rrect(g, x0, y0, x1, y1, rEnd, c);
        else rrect(g, cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, round + (rEnd - round) * sq, [1, 1, 1, 1]);
        g.fill();
        g.restore();
      }
    };

    /* on avance la simulation par petits pas, comme les images du survol */
    const step = (t: number) => {
      while (sim.t < t) {
        const dt = Math.min(1 / 120, t - sim.t);
        sim.t += dt;
        const [tx, ty] = hand(sim.t);
        const k = 1 - Math.pow(0.002, dt);                        /* même lissage que le survol */
        sim.px += (tx - sim.px) * k;
        sim.py += (ty - sim.py) * k;
        const want = sim.t < LEAVE ? 1 : 0;
        sim.power += (want - sim.power) * (1 - Math.pow(0.01, dt)); /* même montée / retombée */
        /* un bloc s'allume quand la chaleur l'atteint */
        CENTRES.forEach(([cx, cy, hw], i) => {
          if (sim.touched[i] !== null) return;
          const dx = Math.max(0, Math.abs(sim.px - cx) - hw), dy = (sim.py - cy) * (LOGO_H / LOGO_W);
          if (Math.hypot(dx, dy) < 0.09 && sim.power > 0.15) {
            sim.touched[i] = sim.t;
            /* la goutte naît sous la main, ramenée dans le bloc */
            const [x0, y0, x1, y1] = BLOCKS[i];
            seeds[i] = [clamp(sim.px * LOGO_W, x0, x1), clamp(sim.py * LOGO_H, y0, y1)];
          }
        });
      }
    };

    /* une image : forme nette + champ flou + chaleur à la main, à travers la palette */
    const frame = (a: number[], power: number, blur: number) => {
      const w = cw, h = ch, r = ratio * u;
      const sg = sc.getContext("2d", { willReadFrequently: true })!;
      sg.clearRect(0, 0, w, h);
      sg.fillStyle = "#fff";
      shape(sg, a);
      const SH = sg.getImageData(0, 0, w, h).data;
      /* the field: the shape, blurred — the blur is a shadow, drawn off-canvas */
      const g = base.getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.shadowColor = "transparent";
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      const off = w * 3;
      g.shadowColor = "#fff";
      g.shadowBlur = (6 + 0.12 * 16 + blur * 18) * r;
      g.shadowOffsetX = off;
      g.fillStyle = "#fff";
      g.translate(-off, 0);
      shape(g, a); /* twice over, so the thick of a block saturates */
      shape(g, a);
      g.setTransform(1, 0, 0, 1, 0, 0);
      /* the cursor COOLS the field: the navy cores open into rings */
      const wg = work.getContext("2d", { willReadFrequently: true })!;
      wg.globalCompositeOperation = "source-over";
      wg.fillStyle = "#000";
      wg.fillRect(0, 0, w, h);
      wg.drawImage(base, 0, 0);
      const cx = (PAD + sim.px * W) * ratio, cy = (PAD + sim.py * H) * ratio;
      if (power > 0.002) {
        const rad = 110 * r, amt = power * 0.68;
        wg.globalCompositeOperation = "multiply";
        const cool = wg.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const v = (k: number) => Math.round(255 * (1 - amt * k));
        cool.addColorStop(0, `rgb(${v(1)},${v(1)},${v(1)})`);
        cool.addColorStop(0.45, `rgb(${v(0.6)},${v(0.6)},${v(0.6)})`);
        cool.addColorStop(1, "#fff");
        wg.fillStyle = cool;
        wg.fillRect(0, 0, w, h);
      }
      const src = wg.getImageData(0, 0, w, h).data;
      const ctx = cv.getContext("2d")!;
      const img = ctx.createImageData(w, h), d = img.data;
      /* toute la forme est chaude, un peu plus près de la main */
      const R2 = (150 * r) ** 2, MELT = 0.75;
      for (let y = 0, i = 0; y < h; y++) {
        const dy2 = (y - cy) * (y - cy);
        for (let x = 0; x < w; x++, i += 4) {
          const f = src[i], v = f * 4, q = ((x - cx) * (x - cx) + dy2) / R2;
          const near = q < 1 ? smooth(1 - q) : 0;
          const m = clamp(power * (0.55 + 0.45 * near), 0, 1);
          const ga = SH[i + 3];
          if (m <= 0) { d[i] = GREY[0]; d[i + 1] = GREY[1]; d[i + 2] = GREY[2]; d[i + 3] = ga; continue; }
          const k = 1 - m, mt = MELT * m, ha = ga * (1 - mt) + LUT[v + 3] * mt;
          d[i] = GREY[0] * k + LUT[v] * m;
          d[i + 1] = GREY[1] * k + LUT[v + 1] * m;
          d[i + 2] = GREY[2] * k + LUT[v + 2] * m;
          d[i + 3] = ga * k + ha * m;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const t0 = performance.now();
    let raf = 0, done = false;
    const tick = (now: number) => {
      const t = ((now - t0) / 1000) * SPEED;
      step(t);
      /* un bloc touché se forme en 0,7 s ; jamais touché, il se forme en refroidissant */
      const a = sim.touched.map((tt) => (tt === null ? seg(t, LEAVE, SETTLE) : seg(t, tt, tt + 0.7)));
      const cool = smooth(seg(t, LEAVE, SETTLE));
      if (t < FADE[1]) frame(a, sim.power, 0.45 * (1 - cool));
      /* Fondu : le logo s'efface sur place en reculant à peine, puis le blanc */
      const e = smooth(seg(t, ...FADE));
      cv.style.opacity = String(1 - e);
      cv.style.transform = `scale(${1 - e * 0.04})`;
      bg.style.opacity = String(1 - out(seg(t, FADE[1] - 0.2, END)));
      if (t < END) raf = requestAnimationFrame(tick);
      else if (!done) { done = true; onComplete(); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <div ref={veil} className="preloader" aria-hidden="true">
      <canvas ref={shown} />
    </div>
  );
}
