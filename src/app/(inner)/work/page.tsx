import type { Metadata } from "next";
import Link from "next/link";
import InfiniteScroll from "@/components/InfiniteScroll";
import { workProjects } from "@/lib/work";

export const metadata: Metadata = {
  title: "Works",
  description:
    "A selection of branding, web and product design projects by Marlay.",
  openGraph: {
    title: "Works — Marlay",
    description:
      "A selection of branding, web and product design projects by Marlay.",
    url: "https://www.marlaytraore.com/work",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Works — Marlay",
    description:
      "A selection of branding, web and product design projects by Marlay.",
  },
};

/* Page Work v2 — maquette Figma « Work Page ». La sidebar vit dans
   work/layout.tsx. Les projets viennent de lib/work.ts (pour l'instant
   des emplacements gris) ; chacun mène à sa page projet. */
export default function WorkPage() {
  return (
    <main className="work enter">
      <h1 className="sr-only">Work</h1>
      {/* sans fin : après le dernier projet, on retombe sur le premier */}
      <InfiniteScroll>
        {workProjects.map((p, i) => (
          <Link key={p.slug} href={`/work/${p.slug}`} className="work-item">
            <div className="work-media">
              <span className="work-ph">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <p className="work-name">{p.title}</p>
          </Link>
        ))}
      </InfiniteScroll>
    </main>
  );
}
