import Link from "next/link";
import HeatLogo from "@/components/HeatLogo";

/* Page d'accueil v2 — maquette Figma « Home Page » (page 2.0) */

const links = [
  { href: "/work", label: "Work" },
  { href: "/work", label: "Archive" },
  { href: "/about", label: "About" },
  { href: "mailto:marlay@studioarct.com", label: "Contact" },
];

export default function Home() {
  return (
    <main className="home">
      <div className="home-stack">
        <section className="home-card" data-heat-zone>
          {/* fond de la carte : la forme de la maquette (deux cartes reliées par un pont) */}
          <img className="home-card-bg" src="/home/card.svg" alt="" width={414} height={412} />

          <div className="home-id">
            <HeatLogo width={96.287} />
            <div className="home-id-text">
              <h1 className="home-name">Marlay Traore</h1>
              <div className="home-meta">
                <span className="home-open">
                  Open
                  <img src="/home/open-dot.svg" alt="" width={12} height={12} />
                </span>
                <span className="home-year">2026 - ARCT</span>
              </div>
            </div>
          </div>

          <p className="home-bio">
            A brand designer with 7+ years of experience crafting modern,{" "}
            <span className="home-hl">creative</span> brand that help businesses stand out.
          </p>
        </section>

        <nav className="home-nav" aria-label="Main">
          {links.map((l) => (
            <Link key={l.label} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>

      <footer className="home-foot">
        <div>
          <p className="home-mono">
            2026 <span className="home-sans">©</span> Studio ARCT
          </p>
          <a className="home-mail" href="mailto:marlay@studioarct.com">
            marlay@studioarct.com
          </a>
        </div>
        <p className="home-mono">“Dreams come true when you don&apos;t sleep”</p>
      </footer>
    </main>
  );
}
