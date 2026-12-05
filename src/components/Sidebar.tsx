"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import HeatLogo from "./HeatLogo";
import MobileMenu from "./MobileMenu";
import HeatText, { IconSvg, type Icon } from "./HeatText";
import { findWork, type WorkProject } from "@/lib/work";

/* La sidebar des pages intérieures (maquettes Figma « Work Page » et
   « Project Page »). Elle vit dans work/layout.tsx : sur une page
   projet, elle s'élargit et montre les infos du projet ; sinon, le menu.
   Collée à gauche sur toute la hauteur de l'écran : le logo avec
   l'effet Heat map en haut (il ramène à l'accueil), le menu en bas.
   La page où l'on est porte la bande noire ; les autres liens ont
   l'effet Heat map sur leur texte. Sur petit écran, elle devient une
   barre en haut. */

/* les icônes de la maquette, en tracés : la même description sert au
   SVG (en currentColor) et au dessin de la chaleur */
const icons: Record<string, Icon> = {
  work: [
    { d: "M2.37685 2.6532C3.4562 1.5739 4.74002 1.23932 6.03375 1.36934C7.29636 1.49637 8.5601 2.06245 9.69196 2.75346L9.3443 3.32247L8.9973 3.89148C7.94383 3.24836 6.87903 2.79463 5.90029 2.69617C4.9531 2.60099 4.08124 2.83486 3.31956 3.59655C3.04904 3.86739 2.82317 4.35951 2.73753 5.09851C2.65314 5.82735 2.71346 6.73355 2.94846 7.74501C3.40231 9.69821 4.49175 11.9706 6.29808 14.0002H4.565C3.04484 12.0413 2.08752 9.93141 1.64964 8.04708C1.38854 6.92335 1.30682 5.85985 1.41266 4.94551C1.51732 4.04194 1.81448 3.21575 2.37685 2.6532Z", fill: true },
    { d: "M12.033 4.65161C13.242 5.90868 14.3489 7.56092 14.9191 9.16658C15.4756 10.7341 15.5946 12.5026 14.4035 13.6939C12.9002 15.1971 10.8622 14.7257 9.34163 13.746C7.9739 12.8647 6.7567 11.4266 6.25049 9.99992H7.69517C8.1637 10.9625 9.0415 11.9669 10.0636 12.6256C11.3948 13.4833 12.6336 13.5774 13.4601 12.7513C14.0843 12.1271 14.1712 11.0441 13.6632 9.61318C13.1687 8.22025 12.1776 6.72558 11.0721 5.57609L12.033 4.65161Z", fill: true },
    { d: "M13.6665 3L8.6665 8H6.6665V6.00001L11.6665 1L13.6665 3Z", stroke: true, square: true },
  ],
  archive: [
    { d: "M2.66683 4H1.3335V12H2.66683", stroke: true, square: true },
    { d: "M13.3335 4H14.6668V12H13.3335", stroke: true, square: true },
    { d: "M10.6668 13.3334V2.66675H5.3335V13.3334H10.6668Z", stroke: true, square: true },
  ],
  about: [
    { d: "M10.6668 3.99992C10.6668 5.47268 9.4729 6.66659 8.00016 6.66659C6.5274 6.66659 5.3335 5.47268 5.3335 3.99992C5.3335 2.52716 6.5274 1.33325 8.00016 1.33325C9.4729 1.33325 10.6668 2.52716 10.6668 3.99992Z", stroke: true },
    { d: "M13.3333 13.9999V11.3333H12", stroke: true, square: true },
    { d: "M13.3335 8.67341V8.66675", stroke: true, square: true },
    { d: "M1.6766 10.2903C4.24662 8.86251 7.1791 8.36831 10.0002 8.80658V10.1588C7.5293 9.72991 4.95272 10.1008 2.66683 11.2734V13.3332H10.6668V14.6666H1.3335V10.481L1.6766 10.2903Z", fill: true },
  ],
  contact: [
    { d: "M2 14.0001H14V10.6667H2V14.0001Z", stroke: true, square: true },
    { d: "M2 8.00008H14V4.66675H2V8.00008Z", stroke: true, square: true },
    { d: "M2 2H7.33333", stroke: true, square: true },
  ],
};

const links = [
  { href: "/work", label: "Work", icon: icons.work },
  { href: "/archive", label: "Archive", icon: icons.archive },
  { href: "/about", label: "About me", icon: icons.about },
  { href: "https://calendly.com/studioarct", label: "Contact", icon: icons.contact, match: "/contact" },
];

const back: Icon = [
  { d: "M14 8H2H2.33333", stroke: true, square: true },
  { d: "M6.66667 12.6668L2 8.00016L6.66667 3.3335", stroke: true, square: true },
];

/* La sidebar en mode projet (maquette « Project Page ») : elle s'est
   élargie, et chaque bloc arrive du flou, l'un après l'autre (--i). */
function ProjectSide({ p }: { p: WorkProject }) {
  return (
    <>
      <div className="side-proj">
        <div className="rise" style={{ "--i": 0 } as React.CSSProperties}>
          <HeatText href="/work" className="side-back" icon={back} size={14} weight={400} tracking={-0.26} color="#252525">
            Back to Work
          </HeatText>
        </div>
        <div className="side-about">
          <h2 className="rise" style={{ "--i": 1 } as React.CSSProperties}>{p.title}</h2>
          <div className="rise" style={{ "--i": 2 } as React.CSSProperties}>
            {p.summary.map((t, i) => <p key={i}>{t}</p>)}
          </div>
        </div>
      </div>
      <dl className="side-facts">
        <div className="rise" style={{ "--i": 3 } as React.CSSProperties}>
          <dt>Credits</dt>
          <dd>{p.credits}</dd>
        </div>
        {p.link && (
          <div className="rise" style={{ "--i": 4 } as React.CSSProperties}>
            <dt>Links</dt>
            <dd>
              <a href={p.link.href} target="_blank" rel="noopener noreferrer">{p.link.label}</a>
            </dd>
          </div>
        )}
      </dl>
    </>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  const band = useRef<HTMLSpanElement>(null);

  /* La bande noire se pose sur le lien de la page courante. Elle n'est
     pas redessinée à chaque page : elle glisse de l'ancien lien au
     nouveau (transition CSS sur sa position et sa taille). */
  useLayoutEffect(() => {
    const n = nav.current, b = band.current;
    if (!n || !b) return;
    delete n.dataset.moving;
    n.querySelectorAll("[data-target]").forEach((x) => delete (x as HTMLElement).dataset.target);
    const place = (to?: HTMLElement) => {
      const here = to ?? n.querySelector<HTMLElement>("[aria-current=page]");
      if (!here) { b.style.opacity = "0"; return; }
      const wide = matchMedia("(min-width: 901px)").matches;
      b.style.opacity = "1";
      /* sur grand écran, la bande prend toute la largeur du menu par le CSS
         (width: 100%) : elle suit la sidebar quand celle-ci se resserre */
      b.style.width = wide ? "" : `${here.offsetWidth}px`;
      b.style.height = `${here.offsetHeight}px`;
      b.style.transform = `translate(${wide ? 0 : here.offsetLeft}px, ${here.offsetTop}px)`;
    };
    place();
    /* première pose sans glisser, ensuite ça glisse */
    requestAnimationFrame(() => b.setAttribute("data-live", ""));
    const ro = new ResizeObserver(() => place());
    ro.observe(n);
    /* au clic, la bande part tout de suite vers le lien choisi, sans
       attendre que la page ait changé */
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>("a.side-link");
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (a.getAttribute("aria-current") === "page") return;
      /* l'ancien lien repasse en gris pendant que la bande le quitte,
         le nouveau passe en blanc pendant qu'elle arrive */
      n.querySelectorAll("[data-target]").forEach((x) => delete (x as HTMLElement).dataset.target);
      n.dataset.moving = "";
      a.dataset.target = "";
      place(a);
    };
    n.addEventListener("click", click);
    return () => {
      ro.disconnect();
      n.removeEventListener("click", click);
    };
  }, [pathname]);

  /* /work/<slug> : la page d'un projet */
  const slug = pathname.match(/^\/work\/([^/]+)/)?.[1];
  const project = slug ? findWork(slug) : undefined;
  return (
    <aside className="side" data-mode={project ? "project" : "nav"}>
      <div className="side-in">
        <div className="side-top">
          <Link href="/" className="side-logo" aria-label="Marlay Traore, home" data-heat-zone>
            <HeatLogo width={96.287} />
          </Link>
          {project && <ProjectSide key={project.slug} p={project} />}
        </div>
        {/* sur téléphone : le bouton hamburger et son menu plein écran */}
        <MobileMenu links={links} />
        {!project && (
        <nav className="side-nav rise-group" aria-label="Main" ref={nav}>
          {/* une seule bande noire, qui glisse jusqu'au lien de la page */}
          <span className="side-band" ref={band} aria-hidden="true" />
          {links.map((l) => (
            <HeatText
              key={l.label}
              href={l.href}
              className="side-link"
              current={pathname.startsWith(l.match ?? l.href)}
              icon={l.icon}
              size={14}
              weight={400}
              tracking={-0.26}
              color="#999999"
            >
              {l.label}
            </HeatText>
          ))}
        </nav>
        )}
      </div>
    </aside>
  );
}
