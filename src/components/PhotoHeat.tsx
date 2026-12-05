"use client";

import { useEffect, useRef } from "react";

/* Le portrait de la page About : les photos passées en heat map,
   tramées, qui défilent très vite sous un cadre de sélection fixe
   (prototype validé : trame, cadre, pas de négatif, vitesse normale).

   Chaque photo est traitée une seule fois : niveaux étirés (2 % – 98 %),
   trame de Bayer 4 × 4 sur 7 paliers, puis chaque gris lu dans la
   palette Neon, du bleu marine au rose. Ensuite elles se succèdent,
   chacune un peu penchée et décalée, avec de temps en temps un arrêt
   sur image. Si l'on demande moins d'animations, une seule photo. */

const S = 360;
const LV = 7;
const STOPS: [number, [number, number, number]][] = [
  [0, [6, 18, 80]],
  [0.16, [12, 44, 150]],
  [0.32, [40, 120, 245]],
  [0.46, [120, 215, 255]],
  [0.58, [255, 228, 100]],
  [0.68, [255, 150, 40]],
  [0.8, [255, 50, 60]],
  [0.9, [255, 90, 190]],
  [1, [255, 150, 225]],
];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function lut() {
  const t = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const u = i / 255;
    let k = 0;
    while (k < STOPS.length - 2 && u > STOPS[k + 1][0]) k++;
    const [u0, c0] = STOPS[k];
    const [u1, c1] = STOPS[k + 1];
    const f = clamp((u - u0) / (u1 - u0), 0, 1);
    for (let c = 0; c < 3; c++) t[i * 3 + c] = c0[c] + (c1[c] - c0[c]) * f;
  }
  return t;
}

function heat(img: HTMLImageElement, LUT: Uint8ClampedArray) {
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S);
  const p = d.data;
  const L = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) L[i] = (p[i * 4] * 0.299 + p[i * 4 + 1] * 0.587 + p[i * 4 + 2] * 0.114) / 255;
  const sorted = Float32Array.from(L).sort();
  const lo = sorted[Math.floor(S * S * 0.02)];
  const hi = sorted[Math.floor(S * S * 0.98)];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let v = clamp((L[i] - lo) / (hi - lo || 1), 0, 1);
      v = Math.pow(v, 0.9);
      v = clamp(Math.round(v * LV + BAYER[(y & 3) * 4 + (x & 3)]) / LV, 0, 1);
      const k = Math.round(v * 255) * 3;
      p[i * 4] = LUT[k];
      p[i * 4 + 1] = LUT[k + 1];
      p[i * 4 + 2] = LUT[k + 2];
      p[i * 4 + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  return c;
}

export default function PhotoHeat({ photos, label }: { photos: string[]; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pic = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const box = pic.current;
    if (!cv || !box) return;
    const ctx = cv.getContext("2d")!;
    const LUT = lut();
    let raf = 0;
    let alive = true;
    let out: HTMLCanvasElement[] = [];
    let idx = 0;
    let next = 0;
    let hold = 0;
    /* l'animation s'arrête quand le portrait sort de l'écran */
    let visible = true;

    const tick = (t: number) => {
      if (visible && out.length && t >= next) {
        idx = (idx + 1 + Math.floor(Math.random() * (out.length - 1))) % out.length;
        ctx.drawImage(out[idx], 0, 0);
        const r = (Math.random() * 2 - 1) * 5;
        const dx = (Math.random() * 2 - 1) * 7;
        const dy = (Math.random() * 2 - 1) * 7;
        const s = 0.94 + Math.random() * 0.12;
        box.style.transform = `translate(${dx}%,${dy}%) rotate(${r}deg) scale(${s})`;
        hold = hold > 0 ? hold - 1 : 0;
        if (!hold && Math.random() < 0.12) {
          hold = 1;
          next = t + 520;
        } else next = t + 95 + Math.random() * 60;
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(cv);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    Promise.all(
      photos.map(
        (src) =>
          new Promise<HTMLImageElement>((res, rej) => {
            const i = new Image();
            i.onload = () => res(i);
            i.onerror = rej;
            i.src = src;
          }),
      ),
    )
      .then((imgs) => {
        if (!alive) return;
        out = imgs.map((i) => heat(i, LUT));
        ctx.drawImage(out[0], 0, 0);
        if (!still) raf = requestAnimationFrame(tick);
      })
      .catch(() => {});

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [photos]);

  return (
    <div className="ph">
      <div className="ph-marks" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <b />
        <b />
      </div>
      <div className="ph-pic" ref={pic}>
        <canvas ref={canvas} width={S} height={S} role="img" aria-label={label} />
      </div>
      <div className="ph-sel" aria-hidden="true">
        <u />
        <u />
        <u />
        <u />
        <s />
      </div>
    </div>
  );
}
