"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useHeat } from "./heat";

/* Un lien (texte, et icône s'il y en a une) avec l'effet Heat map
   (voir heat.ts). Le vrai contenu reste dans le lien, pour les
   lecteurs d'écran et si le canvas ne peut pas s'afficher ; dès que
   la police est là, il devient transparent et le canvas le redessine
   par-dessus, au même endroit — l'icône et le mot chauffent et
   fondent ensemble. */

const FAMILY = "Satoshi";

/* une icône 16 × 16 décrite par ses tracés, pour pouvoir la dessiner
   aussi bien en SVG qu'en canvas */
export type IconPath = { d: string; fill?: boolean; stroke?: boolean; square?: boolean };
export type Icon = IconPath[];

export function IconSvg({ icon }: { icon: Icon }) {
  return (
    <svg className="heat-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      {icon.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.fill ? "currentColor" : undefined}
          stroke={p.stroke ? "currentColor" : undefined}
          strokeWidth={p.stroke ? 1.33333 : undefined}
          strokeMiterlimit={p.stroke ? 10 : undefined}
          strokeLinecap={p.square ? "square" : undefined}
        />
      ))}
    </svg>
  );
}

type Box = { w: number; h: number; tx: number; ix: number; iy: number };

function Heat({ text, icon, size, weight, tracking, color, box }: { text: string; icon?: Icon; size: number; weight: number; tracking: number; color: string; box: Box }) {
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
      /* Dans le champ, les traits sont épaissis : un trait de 2 px
         flouté reste trop pâle pour atteindre le cœur bleu marine de
         la palette, et l'on ne verrait que le liseré rose. */
      const thick = kind === "field";
      g.strokeStyle = "#fff";
      if (icon) {
        g.save();
        g.translate(box.ix, box.iy);
        for (const p of icon) {
          const path = new Path2D(p.d);
          if (p.fill) {
            g.fill(path);
            if (thick) { g.lineWidth = size * 0.1; g.lineJoin = "round"; g.stroke(path); }
          }
          if (p.stroke) {
            g.lineWidth = 1.33333 + (thick ? size * 0.1 : 0);
            g.lineCap = p.square ? "square" : "butt";
            g.lineJoin = "miter";
            g.miterLimit = 10;
            g.stroke(path);
          }
        }
        g.restore();
      }
      g.font = `${weight} ${size}px "${FAMILY}", sans-serif`;
      if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${tracking}px`;
      g.textBaseline = "alphabetic";
      const m = g.measureText(text);
      const asc = m.fontBoundingBoxAscent ?? size * 0.8, desc = m.fontBoundingBoxDescent ?? size * 0.2;
      /* centré dans la ligne comme le texte du DOM */
      const y = (box.h - (asc + desc)) / 2 + asc;
      g.fillText(text, box.tx, y);
      if (thick) {
        g.lineWidth = size * 0.1;
        g.lineJoin = "round";
        g.strokeText(text, box.tx, y);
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
  icon,
  className,
  current = false,
}: {
  /* les liens externes (http…) s'ouvrent dans un nouvel onglet */
  href: string;
  children: string;
  size?: number;
  weight?: number;
  tracking?: number;
  color?: string;
  /* une icône devant le texte, qui chauffe avec lui */
  icon?: Icon;
  className?: string;
  /* le lien de la page où l'on est */
  current?: boolean;
}) {
  const wrap = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<Box | null>(null);

  useEffect(() => {
    let live = true;
    const measure = () => {
      const w = wrap.current, l = label.current;
      if (!w || !l || !live) return;
      const wb = w.getBoundingClientRect(), lb = l.getBoundingClientRect();
      const ic = w.querySelector(".heat-icon")?.getBoundingClientRect();
      setBox({
        w: wb.width,
        h: wb.height,
        tx: lb.left - wb.left,
        ix: ic ? ic.left - wb.left : 0,
        iy: ic ? ic.top - wb.top : 0,
      });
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
    <Link
      href={href}
      className={className ? `heat-text ${className}` : "heat-text"}
      data-heat-zone
      data-ready={box ? "" : undefined}
      aria-current={current ? "page" : undefined}
      {...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span ref={wrap} className="heat-text-box">
        {icon && <IconSvg icon={icon} />}
        <span ref={label} className="heat-text-label">
          {children}
        </span>
        {box && <Heat text={children} icon={icon} size={size} weight={weight} tracking={tracking} color={color} box={box} />}
      </span>
    </Link>
  );
}
