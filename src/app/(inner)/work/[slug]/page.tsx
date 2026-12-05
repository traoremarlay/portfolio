import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findWork, workProjects } from "@/lib/work";
import InfiniteScroll from "@/components/InfiniteScroll";
import WorkMedia from "@/components/WorkMedia";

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
        {p.media.map((m, i) => (
          <div key={m.src} className="proj-media">
            <WorkMedia {...m} eager={i === 0} sizes="(max-width: 900px) 100vw, 65vw" alt={`${p.title} — ${i + 1}`} />
          </div>
        ))}
      </InfiniteScroll>
    </main>
  );
}
