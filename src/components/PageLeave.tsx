"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/* La sortie des pages intérieures.
   Sans ça, au clic, l'ancien contenu disparaît d'un coup (comme un
   rechargement). Ici, un clic sur un lien interne qui change de page
   laisse d'abord partir le contenu de droite (la classe .leaving : les
   cartes remontent et s'estompent dans un flou), puis seulement on
   navigue — et les nouvelles cartes arrivent en cascade (.enter).
   La sidebar, elle, reste en place pendant tout ce temps. */

const OUT = 320; /* ms, la durée de la sortie (voir .leaving dans globals.css) */

export default function PageLeave() {
  const router = useRouter();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let busy = false;
    const click = (e: MouseEvent) => {
      if (busy || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      const main = document.querySelector(".inner > main");
      if (!main) return;
      /* on prend la main sur Next : sa navigation attendra la fin de la sortie */
      e.preventDefault();
      busy = true;
      router.prefetch(url.pathname);
      main.classList.add("leaving");
      setTimeout(() => {
        router.push(url.pathname + url.search + url.hash);
        busy = false;
      }, OUT);
    };
    /* en capture, pour passer avant le clic de <Link> */
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router]);
  return null;
}
