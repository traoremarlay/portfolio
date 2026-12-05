import HeatLogo from "@/components/HeatLogo";
import HeatText from "@/components/HeatText";
import TiltCard from "@/components/TiltCard";
import CopyEmail from "@/components/CopyEmail";

/* Page d'accueil v2 — maquette Figma « Home Page » (page 2.0) */

const links = [
  { href: "/work", label: "Work" },
  { href: "/archive", label: "Archive" },
  { href: "/about", label: "About" },
  { href: "https://calendly.com/studioarct", label: "Contact" },
];

/* le logo, un peu plus grand que dans la maquette (96 px) ; le nom
   reste à sa place : l'écart sous le logo se réduit d'autant */
const LOGO_W = 130;
const LOGO_H = (LOGO_W * 150.078) / 525.272;
const NAME_TOP = 71.51; /* position du nom sous le haut du logo, dans la maquette */

export default function Home() {
  return (
    <main className="home">
      <div className="home-stack">
        <TiltCard className="home-card">
          {/* fond de la carte : la forme de la maquette (deux cartes reliées par un pont) */}
          <img className="home-card-bg" src="/home/card.svg" alt="" width={414} height={412} />

          <div className="home-id" style={{ gap: NAME_TOP - LOGO_H }}>
            <HeatLogo width={LOGO_W} />
            <div className="home-id-text">
              <h1 className="home-name">Marlay Traore</h1>
              <div className="home-meta">
                <span className="home-open">
                  Open
                  {/* le point de la maquette (open-dot.svg), en ligne pour pouvoir l'animer */}
                  <svg className="open-dot" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <circle className="open-dot-halo" cx="6" cy="6" r="6" fill="#66FF00" fillOpacity="0.25" />
                    <circle className="open-dot-core" cx="6" cy="6" r="3" fill="#66FF00" />
                  </svg>
                </span>
                <span className="home-year">2026 - ARCT</span>
              </div>
            </div>
          </div>

          <p className="home-bio">
            A brand designer with 7+ years of experience crafting modern,{" "}
            <span className="home-hl">creative</span> brand that help businesses stand out.
          </p>
        </TiltCard>

        <nav className="home-nav" aria-label="Main">
          {links.map((l) => (
            <HeatText key={l.label} href={l.href}>
              {l.label}
            </HeatText>
          ))}
        </nav>
      </div>

      <footer className="home-foot">
        <div>
          <p className="home-mono">
            2026 <span className="home-sans">©</span> Studio ARCT
          </p>
          <CopyEmail email="marlay@studioarct.com" />
        </div>
        <p className="home-mono home-quote">“Dreams come true when you don&apos;t sleep”</p>
      </footer>
    </main>
  );
}
