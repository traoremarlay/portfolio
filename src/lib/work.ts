/* Les projets de la v2 (page Work et pages projet).
   Textes : le Notion « Personnal Folio » (version anglaise).
   Visuels : le dossier « Folio 2.0 », optimisés dans /public/work/<slug>/ :
   - image  : NN.avif / NN.webp (2482 px) et NN-1280.avif / .webp
   - vidéo  : NN.av1.mp4 (AV1) et NN.mp4 (H.264), affiche NN.jpg
   Toutes les médias d'un projet sont au même format (2482 × 1326). */

export type Media = { kind: "image" | "video"; src: string };

export type WorkProject = {
  slug: string;
  title: string;
  /* le texte de la sidebar, un paragraphe par entrée */
  summary: string[];
  credits: string;
  link?: { label: string; href: string };
  /* la vignette de la page Work (format plus large) */
  cover: Media;
  /* les visuels de droite, dans l'ordre du dossier */
  media: Media[];
};

const img = (slug: string, n: number): Media => ({ kind: "image", src: `/work/${slug}/${String(n).padStart(2, "0")}` });
const vid = (slug: string, n: number): Media => ({ kind: "video", src: `/work/${slug}/${String(n).padStart(2, "0")}` });
/* « 1v, 2, 3… » : la liste des médias d'un projet, v = vidéo */
const list = (slug: string, spec: string): Media[] =>
  spec.split(" ").map((s) => (s.endsWith("v") ? vid(slug, parseInt(s)) : img(slug, parseInt(s))));
const cover = (slug: string, kind: Media["kind"]): Media => ({ kind, src: `/work/${slug}/cover` });

export const workProjects: WorkProject[] = [
  {
    slug: "garden",
    title: "Garden",
    summary: [
      "Garden is my inspiration app, a kind of digital garden where I keep what inspires me and come back to it later with some distance. I started it because my screenshots and moodboards were getting lost between Pinterest, Are.na, Twitter and forgotten folders, to the point where finding an idea became harder than having one.",
      "I designed the branding, the product and the site, with the idea that you can drop in an image, a text, a video or a link without it getting lost along the way. The project started in 2026 and is now in beta.",
    ],
    credits: "Marlay Traoré",
    link: { label: "x.com/gardendotme", href: "https://x.com/gardendotme" },
    cover: cover("garden", "video"),
    media: list("garden", "1v 2 3 4 5 6 7v 8"),
  },
  {
    slug: "studio-17",
    title: "Studio 17",
    summary: [
      "Studio 17 is a creative studio working across photo, video and art direction, whose image no longer really showed the level of its work. They asked me to take over the whole identity, from positioning to typography and tone of voice, starting from a moodboard and genuine free rein.",
      "I presented three directions, they connected with one of them straight away, and I then put everything into a brand guide that explains the choices and how to use them.",
    ],
    credits: "Marlay Traoré",
    link: { label: "instagram.com/studiodixsept.fr", href: "https://www.instagram.com/studiodixsept.fr/" },
    cover: cover("studio-17", "video"),
    media: list("studio-17", "1v 2 3 4 5 6"),
  },
  {
    slug: "quarter",
    title: "Quarter",
    summary: [
      "Quarter is a macOS browser I started designing because I was fed up with current browsers, Chrome's performance was awful for the way I work, and nothing really fitted a creative profile that jumps from one project to another.",
      "I designed it around separate spaces for each project, each with its own identity, in a fairly minimal interface where everything happens in the navigation bar. Quarter is now in beta.",
    ],
    credits: "Marlay Traoré",
    cover: cover("quarter", "video"),
    media: list("quarter", "1v 2 3 4v 5 6v 7 8 9 10v"),
  },
  {
    slug: "hypergrowth",
    title: "HyperGrowth",
    summary: [
      "HyperGrowth is a French company that supports business leaders as they scale, and I worked on the rebrand of its identity as well as the web design of the landing page, under the direction of Léa Reiter, Head of Design & Web.",
      "The team wanted to modernize the image without breaking what already made HyperGrowth, and in the end they chose to keep their historic logomark, which I lightly refined. The colors were also reworked for stronger contrast, and that system carried through to the landing page.",
    ],
    credits: "Marlay Traoré, Léa Reiter",
    link: { label: "hypergrowth.fr", href: "https://www.hypergrowth.fr/" },
    cover: cover("hypergrowth", "video"),
    media: list("hypergrowth", "1 2 3 4v 5 6 7 8 9v 10"),
  },
  {
    slug: "sollace",
    title: "Sollace",
    summary: [
      "Sollace is a Switzerland-based structure that backs and funds several tech products, each with its own brand, and that chooses to stay in the background behind them. The founder trusted me with the strategy and the identity, with one fairly clear idea: the brand should feel reassuring without ever stepping in front of the products it supports.",
      "I built an identity around the idea of light, with a logo of six circles that stand for the double L in the name, all brought together in a brand guide.",
    ],
    credits: "Marlay Traoré",
    link: { label: "x.com/sollace_group", href: "https://x.com/sollace_group" },
    cover: cover("sollace", "video"),
    media: list("sollace", "1v 2 3 4 5 6 7 8v"),
  },
  {
    slug: "studio-arct",
    title: "Studio ARCT",
    summary: [
      "Studio ARCT is my studio. This is where I do branding, landing pages and product design, mostly on tech projects.",
      "I designed the identity and the website, and the studio took this name at the end of 2025, replacing Divine Studio, to better match the way I wanted to work. It's also the home of my own tools, like Garden and Quarter.",
    ],
    credits: "Marlay Traoré",
    link: { label: "studioarct.com", href: "https://studioarct.com/" },
    cover: cover("studio-arct", "image"),
    media: list("studio-arct", "1 2 3 4v 5 6"),
  },
  {
    slug: "jbp-collective",
    title: "JBP Collective",
    summary: [
      "JBP Collective is a creative lab I co-founded with designer friends. It's neither an agency nor a studio, more of a space where we create, experiment and challenge each other without commercial pressure, each with our own style.",
      "Visually the collective is built around a 1-bit aesthetic, engraving and dither, in red, grey, black and white. The idea is also to keep personal work alive, because that's often what feeds everything else.",
    ],
    credits: "Marlay Traoré, Valentin Salvador",
    link: { label: "x.com/JBPcollective", href: "https://x.com/JBPcollective" },
    cover: cover("jbp-collective", "image"),
    media: list("jbp-collective", "1 2 3 4 5 6 7 8"),
  },
  {
    slug: "diazo",
    title: "Diazo",
    summary: [
      "Diazo is an open-source creative workshop where design, prototype and motion live on the same frame, humans and agents together.",
      "I explored a branding direction around that idea of letting very different ways of creating coexist in a single space, with a fairly digital, almost experimental direction, where I let a bit of chaos in rather than smoothing everything out. This is still a first direction, and there's more to explore.",
    ],
    credits: "Marlay Traoré",
    link: { label: "github.com/BRYANN2K/diazo", href: "https://github.com/BRYANN2K/diazo" },
    cover: cover("diazo", "video"),
    media: list("diazo", "1 2 3v 4 5 6v 7"),
  },
];

export const findWork = (slug: string) => workProjects.find((p) => p.slug === slug);
