/* Les projets de la v2 (page Work et pages projet).
   Pour l'instant des emplacements, en attendant les nouveaux projets :
   remplacer titre, texte, crédits, lien, et `media` par les vrais
   visuels (chemins d'images ou de vidéos dans /public). */

export type WorkProject = {
  slug: string;
  title: string;
  /* le texte de la sidebar, un paragraphe par entrée */
  summary: string[];
  credits: string;
  link?: { label: string; href: string };
  /* les visuels de droite ; un nombre = autant d'emplacements gris */
  media: number;
};

const LOREM = [
  "Lorem ipsum dolor sit amet consectetur. Euismod eget nullam senectus enim viverra enim. Id ultricies fermentum eget nisl fames sed lobortis maecenas ut. Sit duis in mattis mauris mauris libero faucibus. Ut laoreet quis adipiscing in.",
  "Magna lorem risus pellentesque id eget fermentum. Amet lobortis pellentesque semper sed velit ac cras aliquet. Pharetra enim quam sed nec netus nullam. Nec tellus habitant lectus metus leo pellentesque quis mauris urna. Urna orci lectus faucibus sagittis sed massa ac aliquet convallis. Vestibulum in dui at odio at ac dolor nunc nunc. Purus sem pretium elementum curabitur urna enim habitasse tristique. Eu pulvinar ut magna in a aliquam tempus. Id mi auctor a et ultrices.",
];

export const workProjects: WorkProject[] = [1, 2, 3, 4].map((n) => {
  const id = String(n).padStart(2, "0");
  return {
    slug: `project-${id}`,
    title: `Project ${id}`,
    summary: LOREM,
    credits: "Designers name",
    link: { label: "Project link", href: "#" },
    media: 3,
  };
});

export const findWork = (slug: string) => workProjects.find((p) => p.slug === slug);
