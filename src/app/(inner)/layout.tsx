import Sidebar from "@/components/Sidebar";
import PageLeave from "@/components/PageLeave";

/* Le cadre commun aux pages intérieures (Work, projets, Archive…).
   La sidebar vit ici, et pas dans chaque page : elle reste en place
   quand on change de page — elle s'élargit en douceur vers un projet,
   la bande noire change de lien, et seul le contenu de droite est
   remplacé (avec son fondu flou). */
export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="inner">
      <PageLeave />
      <Sidebar />
      {children}
    </div>
  );
}
