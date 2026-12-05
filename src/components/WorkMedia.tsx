"use client";

import { useEffect, useRef } from "react";
import type { Media } from "@/lib/work";

/* Un visuel de projet. Les fichiers sont préparés à l'avance (voir
   lib/work.ts) :
   - image : AVIF, sinon WebP, en 1280 ou 2482 px selon l'écran ;
   - vidéo : AV1 si le navigateur sait la lire, sinon H.264. Elle ne se
     charge et ne joue que lorsqu'elle est à l'écran, et se met en pause
     dès qu'elle en sort : la page reste légère même avec beaucoup de
     vidéos (et leurs copies du défilement sans fin). */

type Props = Media & {
  /* largeur affichée, pour que le navigateur choisisse la bonne image */
  sizes: string;
  /* la première image de la page se charge tout de suite */
  eager?: boolean;
  alt?: string;
  /* les variantes disponibles ; les covers JPG/PNG n'en ont qu'une */
  widths?: [number, number];
};

export default function WorkMedia({ kind, src, sizes, eager, alt = "", widths = [1280, 2482] }: Props) {
  if (kind === "video") return <Video src={src} eager={eager} />;
  const [small, large] = widths;
  const set = (ext: string) => `${src}-${small}.${ext} ${small}w, ${src}.${ext} ${large}w`;
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`${src}.webp`}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        draggable={false}
      />
    </picture>
  );
}

function Video({ src, eager }: { src: string; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload !== "auto") {
            v.preload = "auto";
            v.load();
          }
          if (!still) v.play().catch(() => undefined);
        } else {
          v.pause();
        }
      },
      /* on commence un peu avant qu'elle n'apparaisse */
      { rootMargin: "300px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload={eager ? "auto" : "none"}
      poster={`${src}.jpg`}
      aria-hidden="true"
      disablePictureInPicture
    >
      <source src={`${src}.av1.mp4`} type='video/mp4; codecs="av01.0.09M.08"' />
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}
