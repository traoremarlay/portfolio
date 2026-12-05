import type { Metadata } from "next";
import InfiniteScroll from "@/components/InfiniteScroll";

export const metadata: Metadata = {
  title: "Archive",
  description: "Archive — a gallery of work by Marlay.",
};

/* Page Archive v2 — maquette Figma « Archive Page ».
   Une galerie, sans lien vers des projets : on fait juste défiler,
   sans fin. Les images (dossier « Folio 2.0 / Archive ») sont dans
   /public/work/archive/NN.avif|webp, à 1451 px de large.

   L'ordre est mélangé une fois pour toutes (toujours le même d'une
   visite à l'autre, pour que la page soit identique côté serveur et
   navigateur) ; changer SEED pour un autre mélange. */
const COUNT = 23;
const SEED = 7;

function shuffled(n: number, seed: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = seed;
  const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* 23 images sur deux colonnes laisseraient un trou à chaque tour du
   défilement sans fin : on enchaîne deux mélanges différents (46). */
const ARCHIVE = [...shuffled(COUNT, SEED), ...shuffled(COUNT, SEED + 1)].map(
  (i) => `/work/archive/${String(i).padStart(2, "0")}`,
);

export default function ArchivePage() {
  return (
    <main className="arch enter">
      <h1 className="sr-only">Archive</h1>
      <InfiniteScroll className="arch-grid">
        {ARCHIVE.map((src, i) => (
          <figure key={`${src}-${i}`} className="arch-card">
            <div className="arch-img">
              <picture>
                <source type="image/avif" srcSet={`${src}.avif`} />
                <img src={`${src}.webp`} alt="" width={1451} height={1046} loading={i < 4 ? "eager" : "lazy"} decoding="async" draggable={false} />
              </picture>
            </div>
          </figure>
        ))}
      </InfiniteScroll>
    </main>
  );
}
