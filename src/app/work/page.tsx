import type { Metadata } from "next";
import Sidebar from "@/components/Sidebar";
import InfiniteScroll from "@/components/InfiniteScroll";

export const metadata: Metadata = {
  title: "Works",
  description:
    "A selection of branding, web and product design projects by Marlay.",
  openGraph: {
    title: "Works — Marlay",
    description:
      "A selection of branding, web and product design projects by Marlay.",
    url: "https://marlay.fr/work",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Works — Marlay",
    description:
      "A selection of branding, web and product design projects by Marlay.",
  },
};

/* Page Work v2 — maquette Figma « Work Page ».
   Les projets sont des emplacements gris en attendant les nouveaux
   projets et la page projet. Pour les remplacer : une image (ou une
   vidéo) dans .work-media, et un lien vers la page du projet. */
const placeholders = ["Project 01", "Project 02", "Project 03", "Project 04"];

export default function WorkPage() {
  return (
    <div className="inner">
      <Sidebar />
      <main className="work">
        <h1 className="sr-only">Work</h1>
        {/* sans fin : après le dernier projet, on retombe sur le premier */}
        <InfiniteScroll>
          {placeholders.map((name, i) => (
            <article key={name} className="work-item" data-cursor>
              <div className="work-media">
                <span className="work-ph">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <p className="work-name">{name}</p>
            </article>
          ))}
        </InfiniteScroll>
      </main>
    </div>
  );
}
