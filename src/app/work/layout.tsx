import Sidebar from "@/components/Sidebar";

/* Le cadre commun à Work et aux pages projet. La sidebar vit ici, et
   pas dans chaque page : elle reste en place quand on passe de Work à
   un projet, ce qui lui permet de s'élargir (et de se resserrer au
   retour) en douceur au lieu d'être remplacée. */
export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="inner">
      <Sidebar />
      {children}
    </div>
  );
}
