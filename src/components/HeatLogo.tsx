"use client";

import { useRef } from "react";
import { useHeat } from "./heat";

/* Le logo MT avec l'effet Heat map (voir heat.ts).
   Au repos il reste fidèle au SVG : ses 4 blocs collés par les coins,
   les coins libres à peine arrondis. La chaleur lit le logo flouté,
   et c'est là que les blocs fondent ensemble. */

/* le logo, en unités du SVG d'origine (526 × 151) */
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
const CORNER = 12; /* arrondi des coins libres au repos, 0..100 */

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
  const ref = useRef<HTMLCanvasElement>(null);

  useHeat(ref, {
    width,
    height,
    pad,
    /* toutes les distances de l'original sont pensées pour un logo
       d'environ 258 px de large */
    u: width / 258,
    color,
    draw: (g, kind) => {
      const k = width / LOGO_W;
      g.save();
      g.scale(k, k);
      if (kind === "rest") {
        g.beginPath();
        for (const [x0, y0, x1, y1, c] of BLOCKS) roundRect(g, x0, y0, x1, y1, (CORNER / 100) * C * 0.5, c);
        g.fill();
      } else {
        g.fill(new Path2D(LOGO));
      }
      g.restore();
    },
  });

  return (
    <span className="heat-logo" role="img" aria-label={label} style={{ width, height }}>
      <canvas
        ref={ref}
        aria-hidden="true"
        style={{ left: -pad, top: -pad, width: width + pad * 2, height: height + pad * 2 }}
      />
    </span>
  );
}
