"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* Un défilement sans fin, qui ne se voit pas.
   La liste est rendue trois fois à la suite, identique. On arrive au
   milieu ; dès qu'on s'approche d'un bout, la page saute d'une liste
   entière dans l'autre sens. Comme ce qu'on voit est le même au pixel
   près, le saut ne se remarque pas, et la page n'atteint jamais son
   haut ni son bas (donc rien ne rebondit, la sidebar reste immobile).

   « Une liste » = la distance entre le début de la 1re copie et le
   début de la 2e, écart compris : c'est elle qu'on ajoute ou retire. */

export default function InfiniteScroll({
  children,
  className,
  /* sur petit écran, une seule liste qui défile normalement (ex. page
     projet, dont les infos sont en haut de la page) */
  desktopOnly = false,
}: {
  children: ReactNode;
  className?: string;
  desktopOnly?: boolean;
}) {
  const second = useRef<HTMLDivElement>(null);
  const third = useRef<HTMLDivElement>(null);

  /* Les copies restent cliquables (le défilement sans fin y emmène
     souvent : sans ça, les derniers projets ne s'ouvraient plus), mais
     on les retire de la navigation au clavier et des lecteurs d'écran. */
  useEffect(() => {
    second.current?.parentElement
      ?.querySelectorAll<HTMLElement>("[data-clone] a, [data-clone] button")
      .forEach((el) => (el.tabIndex = -1));
  });

  useEffect(() => {
    const a = second.current, b = third.current;
    if (!a || !b) return;
    if (desktopOnly && !matchMedia("(min-width: 901px)").matches) return;
    const root = document.documentElement;
    root.classList.add("no-overscroll");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    let set = 0;
    /* instantané : le site a scroll-behavior: smooth, qui animerait le saut */
    const jump = (y: number) => scrollTo({ top: y, behavior: "instant" });
    const top = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY;
    const measure = () => {
      const before = set;
      set = top(b) - top(a);
      /* première mesure : on se place au début de la copie du milieu ;
         ensuite on garde sa place dans la liste quand la taille change */
      if (!before) jump(set); /* la copie du milieu exactement là où était la 1re */
      else if (set !== before) jump(scrollY * (set / before));
    };
    const loop = () => {
      if (!set) return;
      const y = scrollY;
      if (y < set * 0.5) jump(y + set);
      else if (y > set * 1.5) jump(y - set);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(a);
    addEventListener("scroll", loop, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener("scroll", loop);
      root.classList.remove("no-overscroll");
      if ("scrollRestoration" in history) history.scrollRestoration = "auto";
    };
  }, [desktopOnly]);

  return (
    <div className={["loop", desktopOnly && "loop-desktop", className].filter(Boolean).join(" ")}>
      {/* les copies 1 et 3 servent au raccord : cachées aux lecteurs d'écran */}
      <div className="loop-set" aria-hidden="true" data-clone="">
        {children}
      </div>
      <div className="loop-set" ref={second}>
        {children}
      </div>
      <div className="loop-set" ref={third} aria-hidden="true" data-clone="">
        {children}
      </div>
    </div>
  );
}
