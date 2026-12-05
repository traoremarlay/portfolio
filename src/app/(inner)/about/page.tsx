import type { Metadata } from "next";
import PhotoHeat from "@/components/PhotoHeat";
import CopyEmail from "@/components/CopyEmail";

const DESCRIPTION =
  "A creative designer with 7+ years of experience crafting modern brands that help businesses stand out.";

export const metadata: Metadata = {
  title: "About",
  description: DESCRIPTION,
  openGraph: { title: "About — Marlay Traore", description: DESCRIPTION, type: "profile" },
  twitter: { card: "summary_large_image", title: "About — Marlay Traore", description: DESCRIPTION },
};

/* Page About v2 — maquette Figma « About Page ».
   Deux colonnes séparées de filets : à gauche le nom, à droite le
   portrait en heat map, la présentation, les équipes (en carrousel),
   l'expérience ; puis « Get in touch » sur toute la largeur. La page
   a une vraie fin : pas de boucle, et pas de rebond en bas. */

const PHOTOS = [1, 2, 3, 4, 5].map((n) => `/about/photo-${n}.jpg`);

const STATS = [
  { n: "7+", label: "Years of Experience" },
  { n: "20+", label: "Projects Completed" },
  { n: "15+", label: "Satisfied Clients" },
];

/* les logos de la barre, à leur taille de la maquette */
const LOGOS = [
  { src: "copyfy", name: "Copyfy", w: 67, h: 18 },
  { src: "emblem", name: "Emblem", w: 20, h: 20 },
  { src: "studio17", name: "Studio 17", w: 85, h: 21 },
  { src: "on", name: "On", w: 30, h: 17 },
  { src: "hypergrowth", name: "HyperGrowth", w: 101, h: 18 },
  { src: "garden", name: "Garden", w: 60, h: 19 },
  { src: "volumaker", name: "Volumaker", w: 103, h: 18 },
  { src: "shipstudio", name: "Ship Studio", w: 60, h: 19 },
  { src: "quarter", name: "Quarter", w: 83, h: 20 },
  { src: "sollace", name: "Sollace", w: 107, h: 17 },
];

const EXPERIENCE = [
  {
    title: "Studio ARCT",
    role: "Co-Founder",
    date: "2020 – Present",
    text: "I’ve spent over a decade helping startups, entrepreneurs, and businesses craft unique digital experiences.",
  },
  {
    title: "Beries",
    role: "Art Director",
    date: "2022 – 2024",
    text: "I served as the Art Director for Beries, a cutting-edge clothing brand merging fashion with blockchain technology.",
  },
  {
    title: "CINRA",
    role: "Print Production Manager",
    date: "2017 – 2019",
    text: "My role involved managing workflows, optimizing processes, and monitoring projects to guarantee results that met client expectations.",
  },
];

const AWARDS = [
  {
    title: "Public Award – “Jeux d’hiver et variés” Exhibition",
    role: "Former Museum of Grenoble",
    date: "2018",
    text: "Participation in Grenoble’s contemporary art exhibition, showcasing a reinterpretation of compositions by Joëlle Jacquier.",
  },
];

type Entry = (typeof EXPERIENCE)[number];

function Entries({ label, items }: { label: string; items: Entry[] }) {
  return (
    <section className="ab-list" aria-label={label}>
      <h2 className="ab-pill">{label}</h2>
      <ul>
        {items.map((e) => (
          <li key={e.title}>
            <div className="ab-row">
              <h3 className="ab-row-title">
                {e.title}
                <i aria-hidden="true" />
                <span>{e.role}</span>
              </h3>
              <span className="ab-line" aria-hidden="true" />
              <span className="ab-date">{e.date}</span>
            </div>
            <p className="ab-text">{e.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const X_ICON =
  "M13.1 1.1H15.6L10.1 7.2L16.6 15.4H11.5L7.5 10.4L2.8 15.4H0.3L6.3 9.0L0 1.1H5.2L8.9 5.7L13.1 1.1ZM12.2 14.0H13.6L4.5 2.5H2.9L12.2 14.0Z";
const IG_ICON =
  "M8.3 1.5C10.5 1.5 10.8 1.5 11.7 1.5C12.5 1.5 12.9 1.7 13.2 1.8C13.6 1.9 13.9 2.1 14.2 2.4C14.5 2.7 14.6 3.0 14.8 3.4C14.9 3.7 15.0 4.1 15.1 4.9C15.1 5.8 15.1 6.1 15.1 8.3C15.1 10.5 15.1 10.8 15.1 11.7C15.0 12.5 14.9 12.9 14.8 13.2C14.7 13.6 14.4 13.9 14.2 14.2C13.9 14.5 13.6 14.6 13.2 14.8C12.9 14.9 12.5 15.0 11.7 15.1C10.8 15.1 10.5 15.1 8.3 15.1C6.1 15.1 5.8 15.1 4.9 15.1C4.1 15.0 3.7 14.9 3.4 14.8C3.0 14.7 2.7 14.4 2.4 14.2C2.1 13.9 1.9 13.6 1.8 13.2C1.7 12.9 1.5 12.5 1.5 11.7C1.5 10.8 1.4 10.5 1.4 8.3C1.4 6.1 1.5 5.8 1.5 4.9C1.5 4.1 1.7 3.7 1.8 3.4C1.9 3.0 2.1 2.7 2.4 2.4C2.7 2.1 3.0 1.9 3.4 1.8C3.7 1.7 4.1 1.5 4.9 1.5C5.8 1.5 6.1 1.5 8.3 1.5ZM8.3 0C6.0 0 5.7 0.0 4.8 0.0C4.0 0.0 3.4 0.2 2.8 0.4C2.3 0.6 1.8 0.9 1.3 1.4C0.9 1.8 0.6 2.3 0.4 2.8C0.2 3.4 0.0 4.0 0.0 4.9C0.0 5.7 0 6.0 0 8.3C0 10.6 0.0 10.8 0.0 11.7C0.0 12.6 0.2 13.2 0.4 13.8C0.6 14.3 0.9 14.8 1.3 15.2C1.8 15.7 2.3 16.0 2.8 16.2C3.4 16.4 4.0 16.5 4.9 16.6C5.7 16.6 6.0 16.6 8.3 16.6C10.6 16.6 10.8 16.6 11.7 16.6C12.6 16.5 13.2 16.4 13.8 16.2C14.3 16.0 14.8 15.7 15.2 15.2C15.7 14.8 16.0 14.3 16.2 13.8C16.4 13.2 16.5 12.6 16.6 11.7C16.6 10.8 16.6 10.6 16.6 8.3C16.6 6.0 16.6 5.7 16.6 4.8C16.5 4.0 16.4 3.4 16.2 2.8C16.0 2.3 15.7 1.8 15.2 1.3C14.8 0.9 14.3 0.6 13.8 0.4C13.2 0.2 12.6 0.0 11.7 0.0C10.8 0.0 10.6 0 8.3 0ZM12.7 4.8C13.3 4.8 13.7 4.4 13.7 3.8C13.7 3.3 13.3 2.8 12.7 2.8C12.2 2.8 11.7 3.3 11.7 3.8C11.7 4.4 12.2 4.8 12.7 4.8ZM8.3 11.1C7.3 11.1 6.3 10.6 5.8 9.7C5.3 8.8 5.3 7.8 5.8 6.9C6.3 6.0 7.3 5.5 8.3 5.5C9.8 5.5 11.1 6.8 11.1 8.3C11.1 9.8 9.8 11.1 8.3 11.1V11.1ZM8.3 4.0C6.0 4.0 4.1 6.0 4.1 8.3C4.1 10.6 6.0 12.5 8.3 12.6C10.6 12.6 12.6 10.6 12.6 8.3C12.6 5.9 10.6 4.0 8.3 4.0Z";
const ARCT_ICON =
  "M32.0 16.1V9.3C32.0 8.6 31.5 8.1 30.8 8.1H25.8C23.8 8.1 22.3 6.5 22.3 4.6V1.8C22.3 0.8 21.4 0 20.4 0H5.4C4.4 0 3.5 0.8 3.5 1.8V4.9C3.5 5.6 3.0 6.1 2.4 6.1H1.2C0.5 6.1 0 6.7 0 7.4V12.0C0 12.7 0.5 13.2 1.2 13.2H2.4C3.0 13.2 3.5 13.8 3.5 14.4V19.9C3.5 21.2 5.3 21.5 5.8 20.3L9.5 10.8C9.8 9.9 10.7 9.3 11.7 9.3H21.1C21.7 9.3 22.3 9.8 22.3 10.4V16.1C22.3 16.7 22.8 17.2 23.4 17.2H30.8C31.5 17.2 32.0 16.7 32.0 16.1Z";

export default function AboutPage() {
  return (
    <main className="about">
      {/* ── colonne gauche : le nom ─────────────────────────── */}
      <div className="ab-left">
        <div className="ab-name-top">
          <div className="ab-name rise">
            <div className="ab-status">
              <span className="ab-open">
                Open to work
                <svg className="open-dot" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <circle className="open-dot-halo" cx="6" cy="6" r="6" fill="#66FF00" fillOpacity="0.25" />
                  <circle className="open-dot-core" cx="6" cy="6" r="3" fill="#66FF00" />
                </svg>
              </span>
              <span className="ab-year">2026 - ARCT</span>
            </div>
            <h1>
              <span className="sr-only">Marlay Traore</span>
              <img className="ab-marlay" src="/about/marlay.svg" alt="" width={307} height={113} />
            </h1>
          </div>
        </div>
        <div className="ab-name-bottom">
          <img className="ab-traore rise" style={{ ["--i" as string]: 1 }} src="/about/traore.svg" alt="" width={294} height={86} />
        </div>
      </div>

      {/* ── colonne droite ──────────────────────────────────── */}
      <div className="ab-right">
        <section className="ab-intro" aria-label="Introduction">
          <div className="ab-intro-in">
            <div className="ab-photo rise" style={{ ["--i" as string]: 1 }}>
              <PhotoHeat photos={PHOTOS} label="Portraits of Marlay Traore" />
            </div>
            <p className="ab-lede rise" style={{ ["--i" as string]: 2 }}>
              A creative designer with 7+ years of experience crafting modern brands that help businesses stand out. My
              passion lies in creating digital experiences that are both visually refined and thoughtfully designed to
              drive results.
            </p>
            <ul className="ab-stats rise" style={{ ["--i" as string]: 3 }}>
              {STATS.map((s, i) => (
                <li key={s.label}>
                  {i > 0 && <span className="ab-stat-line" aria-hidden="true" />}
                  <span className="ab-stat">
                    <b>{s.n}</b> {s.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="ab-info">
          <div className="ab-teams">
            <h2 className="ab-teams-label">Teams I’ve collaborated with</h2>
            <div className="ab-marquee">
              <div className="ab-marquee-track">
                {[0, 1].map((copy) => (
                  <ul key={copy} className="ab-logos" aria-hidden={copy === 1 || undefined}>
                    {LOGOS.map((l) => (
                      <li key={l.src}>
                        <img src={`/about/logos/${l.src}.svg`} alt={copy ? "" : l.name} width={l.w} height={l.h} />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
          <Entries label="Experience" items={EXPERIENCE} />
          <Entries label="Awards" items={AWARDS} />
        </section>
      </div>

      {/* ── Get in touch, sur toute la largeur ──────────────── */}
      <section className="ab-contact" aria-labelledby="ab-contact-title">
        <h2 id="ab-contact-title">
          <span className="sr-only">Get in touch</span>
          <img className="ab-git" src="/about/get-in-touch.svg" alt="" width={1373} height={207} />
        </h2>
        <div className="ab-ctas">
          <a className="ab-btn" href="https://calendly.com/studioarct" target="_blank" rel="noopener noreferrer">
            Book a discovery call
          </a>
          <a className="ab-btn" href="https://studioarct.com/" target="_blank" rel="noopener noreferrer">
            <svg width="32" height="21" viewBox="0 0 33 22" aria-hidden="true">
              <path d={ARCT_ICON} fill="currentColor" />
            </svg>
            Studio ARCT
          </a>
        </div>
        <footer className="ab-foot">
          <div className="ab-foot-left">
            <div className="ab-socials">
              <a href="https://x.com/onzeXBT" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)">
                <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
                  <path d={X_ICON} fill="currentColor" />
                </svg>
              </a>
              <a href="https://www.instagram.com/onze.eth/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
                  <path d={IG_ICON} fill="currentColor" />
                </svg>
              </a>
            </div>
            <p className="ab-mono">
              2026 <span className="ab-copy">©</span> Studio ARCT
            </p>
            <CopyEmail email="marlay@studioarct.com" />
          </div>
          <p className="ab-mono ab-quote">“Dreams come true when you don&apos;t sleep”</p>
        </footer>
      </section>
    </main>
  );
}
