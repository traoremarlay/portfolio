"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* La carte qui s'incline sous la main.
   Le curseur sur la carte donne une cible d'inclinaison (bord gauche
   = la carte tourne vers la gauche, haut = elle bascule vers soi) ;
   l'angle la rejoint en douceur à chaque image, puis revient à plat
   quand la main part. Un reflet très léger suit le curseur, découpé
   à la forme exacte de la carte. Coupé si l'on préfère moins de
   mouvement. */

const MAX_X = 7; /* degrés, bascule avant / arrière */
const MAX_Y = 9; /* degrés, rotation gauche / droite */
const LIFT = 1.015; /* la carte s'approche un peu */

export default function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const card = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const s = { rx: 0, ry: 0, sc: 1, gl: 0, tx: 0, ty: 0, ts: 1, tg: 0, gx: 50, gy: 50, raf: 0 };

    const tick = () => {
      /* rejoint la cible : rapide au début, doux à la fin */
      const k = 0.12;
      s.rx += (s.tx - s.rx) * k;
      s.ry += (s.ty - s.ry) * k;
      s.sc += (s.ts - s.sc) * k;
      s.gl += (s.tg - s.gl) * k;
      el.style.transform = `perspective(1100px) rotateX(${s.rx.toFixed(3)}deg) rotateY(${s.ry.toFixed(3)}deg) scale(${s.sc.toFixed(4)})`;
      if (glare.current) {
        glare.current.style.opacity = s.gl.toFixed(3);
        glare.current.style.background = `radial-gradient(circle at ${s.gx}% ${s.gy}%, rgba(255,255,255,0.75), rgba(255,255,255,0) 55%)`;
      }
      const done = Math.abs(s.tx - s.rx) < 0.01 && Math.abs(s.ty - s.ry) < 0.01 && Math.abs(s.ts - s.sc) < 0.0005 && Math.abs(s.tg - s.gl) < 0.005;
      s.raf = done ? 0 : requestAnimationFrame(tick);
    };
    const go = () => { if (!s.raf) s.raf = requestAnimationFrame(tick); };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const b = el.getBoundingClientRect();
      const nx = ((e.clientX - b.left) / b.width) * 2 - 1;
      const ny = ((e.clientY - b.top) / b.height) * 2 - 1;
      s.ty = nx * MAX_Y;
      s.tx = -ny * MAX_X;
      s.ts = LIFT;
      s.tg = 1;
      s.gx = ((nx + 1) / 2) * 100;
      s.gy = ((ny + 1) / 2) * 100;
      go();
    };
    const leave = () => { s.tx = 0; s.ty = 0; s.ts = 1; s.tg = 0; go(); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(s.raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={card} className={className} data-heat-zone>
      {children}
      <div ref={glare} className="tilt-glare" aria-hidden="true" />
    </div>
  );
}
