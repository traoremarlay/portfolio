"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useHeat } from "./heat";

/* Un lien du menu avec l'effet Heat map (voir heat.ts).
   Le vrai texte reste dans le lien, pour les lecteurs d'écran et si
   le canvas ne peut pas s'afficher ; dès que la police est là, il
   devient transparent et le canvas le redessine par-dessus, au même
   endroit. */

const FAMILY = "Satoshi";

function Heat({ text, size, weight, tracking, color, box }: { text: string; size: number; weight: number; tracking: number; color: string; box: { w: number; h: number } }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pad = size * 0.9;
  useHeat(ref, {
    width: box.w,
    height: box.h,
    pad,
    /* la tache sous le curseur, à l'échelle du texte */
    u: size / 42,
    /* le flou du champ, à l'échelle du trait : l'original floute de
       6 à 22 px un trait d'environ 30 px ; ici le trait fait ~2 px */
    fieldU: size / 260,
    color,
    soft: 30,
    melt: 60,
    draw: (g, kind) => {
      g.font = `${weight} ${size}px "${FAMILY}", sans-serif`;
      if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${tracking}px`;
      g.textBaseline = "alphabetic";
      const m = g.measureText(text);
      const asc = m.fontBoundingBoxAscent ?? size * 0.8, desc = m.fontBoundingBoxDescent ?? size * 0.2;
      /* centré dans la ligne comme le texte du DOM */
      const y = (box.h - (asc + desc)) / 2 + asc;
      g.fillText(text, 0, y);
      /* Dans le champ, le trait est épaissi : un trait de 2 px flouté
         reste trop pâle pour atteindre le cœur bleu marine de la
         palette, et le mot ne montrerait que son liseré rose. */
      if (kind === "field") {
        g.strokeStyle = "#fff";
        g.lineWidth = size * 0.1;
        g.lineJoin = "round";
        g.strokeText(text, 0, y);
      }
    },
  });
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="heat-text-canvas"
      style={{ left: -pad, top: -pad, width: box.w + pad * 2, height: box.h + pad * 2 }}
    />
  );
}

export default function HeatText({
  href,
  children,
  size = 17.293,
  weight = 500,
  tracking = -0.6917,
  color = "#656665",
  before,
  className,
}: {
  href: string;
  children: string;
  size?: number;
  weight?: number;
  tracking?: number;
  color?: string;
  /* une icône devant le texte, hors de l'effet */
  before?: ReactNode;
  className?: string;
}) {
  const label = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    let live = true;
    const measure = () => {
      const el = label.current;
      if (el && live) setBox({ w: el.offsetWidth, h: el.offsetHeight });
    };
    document.fonts
      .load(`${weight} ${size}px "${FAMILY}"`)
      .catch(() => undefined)
      .then(measure);
    return () => {
      live = false;
    };
  }, [size, weight]);

  return (
    <Link href={href} className={className ? `heat-text ${className}` : "heat-text"} data-heat-zone data-ready={box ? "" : undefined}>
      {before}
      <span ref={label} className="heat-text-label">
        {children}
        {box && <Heat text={children} size={size} weight={weight} tracking={tracking} color={color} box={box} />}
      </span>
    </Link>
  );
}
