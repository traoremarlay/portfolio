import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findWork, workProjects } from "@/lib/work";
import InfiniteScroll from "@/components/InfiniteScroll";

/* Page projet v2 — maquette Figma « Project Page ».
   La sidebar (infos du projet) vit dans work/layout.tsx, pour pouvoir
   s'élargir en douceur quand on arrive depuis Work ; ici, seulement
   les visuels de droite, en défilement sans fin. */

export function generateStaticParams() {
  return workProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = findWork(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary[0],
    openGraph: { title: `${p.title} — Marlay`, description: p.summary[0], url: `https://www.marlaytraore.com/work/${p.slug}`, type: "article" },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = findWork(slug);
  if (!p) notFound();
  return (
    <main className="proj enter">
      <h1 className="sr-only">{p.title}</h1>
      <InfiniteScroll desktopOnly>
        {Array.from({ length: p.media }, (_, i) => (
          <div key={i} className="proj-media">
            <span>{String(i + 1).padStart(2, "0")}</span>
          </div>
        ))}
      </InfiniteScroll>
    </main>
  );
}
