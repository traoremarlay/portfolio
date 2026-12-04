"use client";

import { useEffect, useRef, useState } from "react";

/* L'adresse du footer : un clic la copie, au lieu d'ouvrir l'app mail.
   Au survol, « Copy » apparaît à côté en Space Mono ; après le clic,
   « Copied » avec le point vert du « Open » de la carte, puis ça
   s'efface. Les lecteurs d'écran entendent la confirmation. */

export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      /* sans accès au presse-papiers : la vieille méthode */
      const t = document.createElement("textarea");
      t.value = email;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button type="button" className="copy-mail" data-copied={copied || undefined} onClick={copy}>
      <span className="copy-mail-address">{email}</span>
      <span className="copy-mail-hint" aria-hidden="true">
        {copied ? (
          <>
            Copied
            <img src="/home/open-dot.svg" alt="" width={12} height={12} />
          </>
        ) : (
          "Copy"
        )}
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Email address copied" : ""}
      </span>
    </button>
  );
}
