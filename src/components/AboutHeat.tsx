"use client";

import { useEffect, useRef, useState } from "react";
import { useHeat } from "./heat";

/* L'effet Heat map (heat.ts) sur deux éléments de la page About :
   les étiquettes noires (« Experience », « Awards ») et le grand
   « Get in touch ». Au repos, le canvas redessine exactement l'élément
   à l'identique ; au survol, il chauffe et fond sous la main, comme
   le logo et le menu. Le vrai texte reste dans le DOM pour les
   lecteurs d'écran, et s'affiche seul si le canvas ne peut pas. */

const INK = "#252525";

/* ── l'étiquette : une pilule pleine, le texte évidé dedans ── */

type TagBox = { w: number; h: number; tx: number };
const TAG_FONT = { size: 12, weight: 400, family: "Geist" };

function TagCanvas({ text, box }: { text: string; box: TagBox }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pad = 16;
  useHeat(ref, {
    width: box.w,
    height: box.h,
    pad,
    u: 0.42,
    fieldU: 0.45,
    color: INK,
    soft: 30,
    melt: 55,
    draw: (g) => {
      g.beginPath();
      g.roundRect(0, 0, box.w, box.h, box.h / 2);
      g.fill();
      /* le texte est un trou dans la pilule : le blanc de la page passe à travers */
      g.save();
      g.globalCompositeOperation = "destination-out";
      g.font = `${TAG_FONT.weight} ${TAG_FONT.size}px "${TAG_FONT.family}", sans-serif`;
      g.textBaseline = "alphabetic";
      const m = g.measureText(text);
      const asc = m.fontBoundingBoxAscent ?? TAG_FONT.size * 0.8;
      const desc = m.fontBoundingBoxDescent ?? TAG_FONT.size * 0.2;
      g.fillText(text, box.tx, (box.h - (asc + desc)) / 2 + asc);
      g.restore();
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

export function HeatTag({ children }: { children: string }) {
  const tag = useRef<HTMLHeadingElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<TagBox | null>(null);

  useEffect(() => {
    let live = true;
    const measure = () => {
      const t = tag.current, l = label.current;
      if (!t || !l || !live) return;
      const tb = t.getBoundingClientRect(), lb = l.getBoundingClientRect();
      setBox({ w: tb.width, h: tb.height, tx: lb.left - tb.left });
    };
    document.fonts
      .load(`${TAG_FONT.weight} ${TAG_FONT.size}px "${TAG_FONT.family}"`)
      .catch(() => undefined)
      .then(measure);
    return () => {
      live = false;
    };
  }, []);

  return (
    <h2 ref={tag} className="ab-pill" data-heat-zone data-ready={box ? "" : undefined}>
      <span ref={label}>{children}</span>
      {box && <TagCanvas text={children} box={box} />}
    </h2>
  );
}

/* ── « Get in touch » : le tracé vectoriel de la maquette ── */

const GIT_W = 1373;
const GIT_H = 206.256;
const GIT_SRC = "/about/get-in-touch.svg";

function TitleCanvas({ width, paths }: { width: number; paths: Path2D[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const k = width / GIT_W;
  const height = GIT_H * k;
  const pad = Math.round(40 * k) + 8;
  useHeat(ref, {
    width,
    height,
    pad,
    u: 1.45 * k,
    fieldU: 1.35 * k,
    color: INK,
    soft: 30,
    melt: 60,
    /* une très grande forme : on limite la densité de pixels pour rester fluide */
    maxRatio: 1.25,
    draw: (g) => {
      g.save();
      g.scale(k, k);
      for (const p of paths) g.fill(p);
      g.restore();
    },
  });
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="heat-text-canvas"
      style={{ left: -pad, top: -pad, width: width + pad * 2, height: height + pad * 2 }}
    />
  );
}

export function HeatTitle({ label }: { label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [paths, setPaths] = useState<Path2D[] | null>(null);

  /* les tracés, lus une fois dans le SVG de la maquette */
  useEffect(() => {
    let live = true;
    fetch(GIT_SRC)
      .then((r) => r.text())
      .then((svg) => {
        if (!live) return;
        const ds = [...svg.matchAll(/\sd="([^"]+)"/g)].map((m) => new Path2D(m[1]));
        if (ds.length) setPaths(ds);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  /* la largeur suit la page ; on redessine quand elle change */
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ready = Boolean(paths && width);
  return (
    <h2 className="ab-git-title" id="ab-contact-title" data-heat-zone data-ready={ready ? "" : undefined}>
      <span className="sr-only">{label}</span>
      <div ref={wrap} className="ab-git-box">
        <img className="ab-git" src={GIT_SRC} alt="" width={GIT_W} height={207} />
        {ready && <TitleCanvas width={width} paths={paths!} />}
      </div>
    </h2>
  );
}
