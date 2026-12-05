"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IconSvg, type Icon } from "./HeatText";

/* Le menu sur téléphone et petite tablette (≤ 900 px) : un bouton
   hamburger en haut à droite, qui ouvre le menu en plein écran.
   La page où l'on est porte la bande noire, comme sur la sidebar.
   Il se ferme au choix d'un lien, avec la croix ou la touche Échap. */

export type MenuLink = { href: string; label: string; icon: Icon; match?: string };

export default function MobileMenu({ links }: { links: MenuLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  /* une nouvelle page : le menu se referme */
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden"; /* la page ne défile pas sous le menu */
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => {
      root.style.overflow = before;
      removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="burger"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        data-open={open || undefined}
      >
        <span />
        <span />
      </button>
      {/* dans <body> : la barre du haut a un flou d'arrière-plan, qui
          enfermerait un élément « fixed » dans ses propres limites */}
      {mounted && createPortal(
      <div id="mobile-menu" className="mmenu" data-open={open || undefined} hidden={!open}>
        {/* la même barre que la page, avec la croix à la place du hamburger */}
        <div className="mmenu-top">
          <Link href="/" className="mmenu-logo" aria-label="Marlay Traore, home" onClick={() => setOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/home/logo.svg" alt="" width={96} height={27} />
          </Link>
          <button type="button" className="burger mmenu-close" data-open aria-label="Close menu" onClick={() => setOpen(false)}>
            <span />
            <span />
          </button>
        </div>
        <nav aria-label="Main">
          {links.map((l, i) => {
            const here = pathname.startsWith(l.match ?? l.href);
            const external = /^https?:/.test(l.href);
            return (
              <Link
                key={l.label}
                href={l.href}
                className="mmenu-link"
                aria-current={here ? "page" : undefined}
                style={{ "--i": i } as React.CSSProperties}
                onClick={() => setOpen(false)}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <IconSvg icon={l.icon} />
                <span>{l.label}</span>
              </Link>
            );
          })}
        </nav>
        <p className="mmenu-foot">2026 © Studio ARCT</p>
      </div>,
      document.body,
      )}
    </>
  );
}
