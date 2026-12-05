import type { Metadata } from "next";
import InfiniteScroll from "@/components/InfiniteScroll";

export const metadata: Metadata = {
  title: "Archive",
  description: "Archive — a gallery of work by Marlay.",
};

/* Page Archive v2 — maquette Figma « Archive Page ».
   Une galerie, sans lien vers des projets : on fait juste défiler,
   sans fin. Pour l'instant des emplacements gris ; pour mettre les
   images, remplacer ARCHIVE par leurs chemins (dans /public) et le
   contenu de .arch-img par une <img>. */
const ARCHIVE = Array.from({ length: 8 }, (_, i) => String(i + 1).padStart(2, "0"));

export default function ArchivePage() {
  return (
    <main className="arch enter">
      <h1 className="sr-only">Archive</h1>
      <InfiniteScroll className="arch-grid">
        {ARCHIVE.map((n) => (
          <figure key={n} className="arch-card">
            <div className="arch-img">
              <span>{n}</span>
            </div>
          </figure>
        ))}
      </InfiniteScroll>
    </main>
  );
}
