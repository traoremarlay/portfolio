import type { Metadata } from "next";
import Link from "next/link";
import InfiniteScroll from "@/components/InfiniteScroll";
import { workProjects } from "@/lib/work";
import WorkMedia from "@/components/WorkMedia";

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
   work/layout.tsx. Les projets viennent de lib/work.ts ; chacun mène
   à sa page projet. */
export default function WorkPage() {
  return (
    <main className="work enter">
      <h1 className="sr-only">Work</h1>
      {/* sans fin : après le dernier projet, on retombe sur le premier */}
      <InfiniteScroll>
        {workProjects.map((p, i) => (
          <Link key={p.slug} href={`/work/${p.slug}`} className="work-item">
            <div className="work-media">
              <WorkMedia {...p.cover} eager={i === 0} sizes="(max-width: 900px) 100vw, 76vw" alt="" />
            </div>
            <p className="work-name">{p.title}</p>
          </Link>
        ))}
      </InfiniteScroll>
    </main>
  );
}
