// Bannière dessinée par-dessus la prise d’accueil.
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import icone from "../../../../../mobile/assets/icon.png";
import { C, OMBRE } from "../accueil/charte";
import { enImages, type Banniere } from "./plans";

export const BanniereNotification = ({ banniere }: { banniere: Banniere }) => {
  const frame = useCurrentFrame() - enImages(banniere.a);
  const { fps } = useVideoConfig();
  const duree = enImages(2.5);
  if (frame < 0 || frame >= duree) return null;

  const entree = spring({ frame, fps, config: { damping: 19, stiffness: 180 } });
  const sortie = interpolate(frame, [duree - 9, duree], [0, 1], { extrapolateLeft: "clamp" });
  const position = -120 * (1 - entree + sortie);
  return (
    <div style={{
      position: "absolute", top: 26, left: "4%", right: "4%", padding: "0.85em",
      transform: `translateY(${position}%)`,
      display: "flex", alignItems: "flex-start", gap: "0.65em",
      color: C.encre, background: C.blanc, boxShadow: OMBRE.carte,
      border: `1px solid ${C.grisTrait}`, borderRadius: "1.1em", lineHeight: 1.25,
    }}>
      <Img src={icone} alt="" style={{ width: "2em", height: "2em", borderRadius: "0.48em" }} />
      <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
        <div style={{ color: C.grisTexte, fontSize: "0.82em", marginBottom: 3 }}>{banniere.appli ?? "Planner"}</div>
        <div style={{ fontWeight: 700 }}>{banniere.titre}</div>
        <div style={{ marginTop: 3 }}>{banniere.texte}</div>
      </div>
    </div>
  );
};
