// Présentation de l’application aux couleurs de HESTIM (16:9) : ouverture, chapitres, plans légendés et fin.
// HESTIM est nommé ici sur choix explicite du chef (17 déc. 2026), pour cette vidéo seulement.
import {
  AbsoluteFill, Audio, getStaticFiles, Img, interpolate, Sequence, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { C, POLICE } from "../accueil/charte";
import { TelephoneParcours } from "../parcours/TelephoneParcours";
import type { Etape } from "../parcours/plans";
import { blocs, CARTON_H, DUREE_H, FERMETURE_H, FONDU_H, OUVERTURE_H } from "./montageHestim";

const MARINE = "#001861";
const ORANGE = "#F26322";
const borne = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const logo = staticFile("logos/HESTIM.png");

const useFondu = (sortieFinale = false) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const entree = interpolate(frame, [0, FONDU_H], [0, 1], borne);
  const sortie = sortieFinale ? 0 : interpolate(frame, [durationInFrames - FONDU_H, durationInFrames - 1], [0, 1], borne);
  return { opacite: entree * (1 - sortie), sortie };
};

const CartonMarque = ({ fin = false }: { fin?: boolean }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacite } = useFondu(fin);
  const monte = spring({ frame, fps, durationInFrames: 30, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: MARINE, color: C.blanc }}>
      <div style={{
        display: "grid", justifyItems: "center", gap: 44, textAlign: "center", opacity: opacite,
        transform: `translateY(${(1 - monte) * 30}px)`,
      }}>
        <div style={{ background: C.blanc, borderRadius: 36, padding: "38px 56px" }}>
          <Img src={logo} style={{ width: 620, display: "block" }} />
        </div>
        <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: "-0.04em" }}>
          {fin ? "HESTIM Planner" : "L’application de votre école"}
        </div>
        <div style={{ width: 120, height: 8, borderRadius: 4, background: ORANGE }} />
        <div style={{ fontSize: 40, fontWeight: 500, color: "#DCE3F5" }}>
          {fin ? "Votre école, dans votre poche." : "Planning, notes, absences, cours et stages, au même endroit."}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CartonChapitre = ({ numero, titre }: { numero: string; titre: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacite } = useFondu();
  const trait = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 220, background: MARINE, color: C.blanc }}>
      <div style={{ opacity: opacite }}>
        <div style={{ fontSize: 64, fontWeight: 700, color: ORANGE }}>{numero}</div>
        <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: "-0.05em", lineHeight: 1.05 }}>{titre}</div>
        <div style={{ marginTop: 36, width: 260 * trait, height: 8, borderRadius: 4, background: ORANGE }} />
      </div>
    </AbsoluteFill>
  );
};

const Plan = ({ etape, chapitre, source }: { etape: Etape; chapitre: string; source?: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { opacite, sortie } = useFondu();
  const arrivee = spring({ frame, fps, durationInFrames: 24, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${C.blanc} 30%, #E3E9F7)` }}>
      <Img src={logo} style={{ position: "absolute", top: 64, left: 156, width: 250, opacity: 0.95 }} />
      <AbsoluteFill style={{
        display: "grid", gridTemplateColumns: "minmax(0, 1fr) 650px", alignItems: "center",
        padding: "0 112px 0 156px", gap: 40, opacity: opacite,
      }}>
        <div style={{ color: MARINE, transform: `translateY(${(1 - arrivee) * 28 - sortie * 12}px)` }}>
          <div style={{ fontSize: 34, fontWeight: 600, color: ORANGE, marginBottom: 22 }}>{chapitre}</div>
          <div style={{ fontSize: 92, lineHeight: 1.04, fontWeight: 700, letterSpacing: "-0.05em", textWrap: "balance" }}>
            {etape.titre}
          </div>
          <div style={{ marginTop: 30, maxWidth: 760, color: C.encre, fontSize: 44, lineHeight: 1.3, textWrap: "balance" }}>
            {etape.sousTitre}
          </div>
        </div>
        <div style={{ justifySelf: "center" }}>
          <TelephoneParcours etape={etape} source={source} vertical={false} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const PresentationHestim = () => {
  const fichiers = new Set(getStaticFiles().map(({ name }) => name));
  const piste = "audio/crying-sea-mixkit-1023.mp3";
  return (
    <AbsoluteFill style={{ fontFamily: `${POLICE}, system-ui, sans-serif`, background: MARINE }}>
      <Sequence durationInFrames={OUVERTURE_H} name="Ouverture · HESTIM">
        <CartonMarque />
      </Sequence>
      {blocs.map((bloc) => {
        if (bloc.type === "carton") {
          return (
            <Sequence key={bloc.debut} from={bloc.debut} durationInFrames={CARTON_H} name={`Chapitre ${bloc.numero}`}>
              <CartonChapitre numero={bloc.numero} titre={bloc.titre} />
            </Sequence>
          );
        }
        const clip = `hestim/${bloc.etape.clip}`;
        return (
          <Sequence key={bloc.debut} from={bloc.debut} durationInFrames={bloc.duree} name={bloc.etape.titre}>
            <Plan etape={bloc.etape} chapitre={bloc.chapitre} source={fichiers.has(clip) ? staticFile(clip) : undefined} />
          </Sequence>
        );
      })}
      <Sequence from={DUREE_H - FERMETURE_H} durationInFrames={FERMETURE_H} name="Fin · HESTIM Planner">
        <CartonMarque fin />
      </Sequence>
      {fichiers.has(piste) && (
        <Audio
          src={staticFile(piste)}
          volume={(f) => interpolate(f, [0, 30, DUREE_H - 90, DUREE_H - 1], [0, 0.5, 0.5, 0], borne)}
        />
      )}
    </AbsoluteFill>
  );
};
