"use client";

import { useEffect, useRef, useState } from "react";

/* Le curseur du site : un rond noir de 10 px qui suit la souris avec
   un léger retard. Sur ce qui se clique (liens, boutons, [data-cursor]),
   il grossit et devient soit un négatif de ce qu'il survole, soit une
   tache de chaleur aux couleurs de la heat map.

   Seulement avec une souris (pointer: fine) : au doigt, rien ne change.
   Le curseur natif n'est caché qu'une fois ce composant monté. */

type Variant = "negative" | "heat";
const KEY = "cursor-variant";
const INTERACTIVE = "a, button, [role=button], [data-cursor], label, summary, select";

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<Variant>("negative");
  /* sélecteur provisoire pour comparer les deux variantes, jamais en prod */
  const [chooser, setChooser] = useState(false);

  useEffect(() => {
    const host = location.hostname;
    setChooser(!/(^|\.)marlaytraore\.com$/.test(host));
    try {
      const v = localStorage.getItem(KEY);
      if (v === "heat" || v === "negative") setVariant(v);
    } catch { /* stockage indisponible : la variante par défaut */ }
  }, []);

  useEffect(() => {
    const el = dot.current;
    if (!el || !matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const s = { x: -100, y: -100, tx: -100, ty: -100, raf: 0, shown: false };
    const tick = () => {
      /* rejoint la souris en douceur ; sans retard si on préfère moins de mouvement */
      const k = still ? 1 : 0.28;
      s.x += (s.tx - s.x) * k;
      s.y += (s.ty - s.y) * k;
      el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
      s.raf = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      s.tx = e.clientX;
      s.ty = e.clientY;
      if (!s.shown) { s.x = s.tx; s.y = s.ty; s.shown = true; el.dataset.on = ""; }
      const hit = (e.target as Element | null)?.closest?.(INTERACTIVE);
      if (hit) el.dataset.hover = ""; else delete el.dataset.hover;
      if (!s.raf) s.raf = requestAnimationFrame(tick);
    };
    const leave = () => { delete el.dataset.on; s.shown = false; };
    const down = () => { el.dataset.down = ""; };
    const up = () => { delete el.dataset.down; };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(s.raf);
      document.documentElement.classList.remove("has-cursor");
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
    };
  }, []);

  const pick = (v: Variant) => {
    setVariant(v);
    try { localStorage.setItem(KEY, v); } catch { /* rien */ }
  };

  return (
    <>
      <div ref={dot} className="cursor" data-variant={variant} aria-hidden="true">
        <span />
      </div>
      {chooser && (
        <div className="cursor-chooser" role="group" aria-label="Variante du curseur (preview uniquement)">
          <span>Curseur</span>
          <button type="button" aria-pressed={variant === "negative"} onClick={() => pick("negative")}>Négatif</button>
          <button type="button" aria-pressed={variant === "heat"} onClick={() => pick("heat")}>Heat</button>
        </div>
      )}
    </>
  );
}
