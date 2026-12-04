"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import HeatLogo from "./HeatLogo";
import HeatText from "./HeatText";

/* La sidebar des pages intérieures (maquette Figma « Work Page »).
   Collée à gauche sur toute la hauteur de l'écran : le logo avec
   l'effet Heat map en haut (il ramène à l'accueil), le menu en bas.
   La page où l'on est porte la bande noire ; les autres liens ont
   l'effet Heat map sur leur texte. Sur petit écran, elle devient une
   barre en haut. */

/* les icônes de la maquette, en currentColor pour suivre l'état du lien */
const icons = {
  work: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.37685 2.6532C3.4562 1.5739 4.74002 1.23932 6.03375 1.36934C7.29636 1.49637 8.5601 2.06245 9.69196 2.75346L9.3443 3.32247L8.9973 3.89148C7.94383 3.24836 6.87903 2.79463 5.90029 2.69617C4.9531 2.60099 4.08124 2.83486 3.31956 3.59655C3.04904 3.86739 2.82317 4.35951 2.73753 5.09851C2.65314 5.82735 2.71346 6.73355 2.94846 7.74501C3.40231 9.69821 4.49175 11.9706 6.29808 14.0002H4.565C3.04484 12.0413 2.08752 9.93141 1.64964 8.04708C1.38854 6.92335 1.30682 5.85985 1.41266 4.94551C1.51732 4.04194 1.81448 3.21575 2.37685 2.6532Z" fill="currentColor" />
      <path d="M12.033 4.65161C13.242 5.90868 14.3489 7.56092 14.9191 9.16658C15.4756 10.7341 15.5946 12.5026 14.4035 13.6939C12.9002 15.1971 10.8622 14.7257 9.34163 13.746C7.9739 12.8647 6.7567 11.4266 6.25049 9.99992H7.69517C8.1637 10.9625 9.0415 11.9669 10.0636 12.6256C11.3948 13.4833 12.6336 13.5774 13.4601 12.7513C14.0843 12.1271 14.1712 11.0441 13.6632 9.61318C13.1687 8.22025 12.1776 6.72558 11.0721 5.57609L12.033 4.65161Z" fill="currentColor" />
      <path d="M13.6665 3L8.6665 8H6.6665V6.00001L11.6665 1L13.6665 3Z" strokeWidth="1.33333" strokeMiterlimit="10" strokeLinecap="square" stroke="currentColor" />
    </svg>
  ),
  archive: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.66683 4H1.3335V12H2.66683" strokeWidth="1.33333" strokeMiterlimit="10" strokeLinecap="square" stroke="currentColor" />
      <path d="M13.3335 4H14.6668V12H13.3335" strokeWidth="1.33333" strokeMiterlimit="10" strokeLinecap="square" stroke="currentColor" />
      <path d="M10.6668 13.3334V2.66675H5.3335V13.3334H10.6668Z" strokeWidth="1.33333" strokeMiterlimit="10" strokeLinecap="square" stroke="currentColor" />
    </svg>
  ),
  about: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M10.6668 3.99992C10.6668 5.47268 9.4729 6.66659 8.00016 6.66659C6.5274 6.66659 5.3335 5.47268 5.3335 3.99992C5.3335 2.52716 6.5274 1.33325 8.00016 1.33325C9.4729 1.33325 10.6668 2.52716 10.6668 3.99992Z" strokeWidth="1.33333" stroke="currentColor" />
      <path d="M13.3333 13.9999V11.3333H12" strokeWidth="1.33333" strokeMiterlimit="10" strokeLinecap="square" stroke="currentColor" />
      <path d="M13.3335 8.67341V8.66675" strokeWidth="1.33333" strokeLinecap="square" stroke="currentColor" />
      <path d="M1.6766 10.2903C4.24662 8.86251 7.1791 8.36831 10.0002 8.80658V10.1588C7.5293 9.72991 4.95272 10.1008 2.66683 11.2734V13.3332H10.6668V14.6666H1.3335V10.481L1.6766 10.2903Z" fill="currentColor" />
    </svg>
  ),
  contact: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 14.0001H14V10.6667H2V14.0001Z" strokeWidth="1.33333" strokeMiterlimit="10" strokeLinecap="square" stroke="currentColor" />
      <path d="M2 8.00008H14V4.66675H2V8.00008Z" strokeWidth="1.33333" strokeMiterlimit="10" strokeLinecap="square" stroke="currentColor" />
      <path d="M2 2H7.33333" strokeWidth="1.33333" strokeLinecap="square" stroke="currentColor" />
    </svg>
  ),
};

const links = [
  { href: "/work", label: "Work", icon: icons.work },
  { href: "/work", label: "Archive", icon: icons.archive, match: "/archive" },
  { href: "/about", label: "About me", icon: icons.about },
  { href: "mailto:marlay@studioarct.com", label: "Contact", icon: icons.contact, match: "/contact" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="side">
      <div className="side-in">
        <Link href="/" className="side-logo" aria-label="Marlay Traore, home" data-heat-zone>
          <HeatLogo width={96.287} />
        </Link>
        <nav className="side-nav" aria-label="Main">
          {links.map((l) => {
            const here = pathname.startsWith(l.match ?? l.href);
            return here ? (
              <Link key={l.label} href={l.href} className="side-link side-here" aria-current="page">
                {l.icon}
                <span>{l.label}</span>
              </Link>
            ) : (
              <HeatText
                key={l.label}
                href={l.href}
                className="side-link"
                before={l.icon}
                size={14}
                weight={400}
                tracking={-0.26}
                color="#999999"
              >
                {l.label}
              </HeatText>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
