// Gabarit commun des deux formats, titres animés et cartons.
import {
  AbsoluteFill, Audio, getStaticFiles, interpolate, Sequence, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { C, POLICE } from "../accueil/charte";
import { LogoHorloge } from "../accueil/elements/LogoHorloge";
import { DUREE_PARCOURS, FERMETURE, OUVERTURE, plans, TRANSITION, type Etape } from "./plans";
import { TelephoneParcours } from "./TelephoneParcours";

const interpolation = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const demiTransition = TRANSITION / 2;
const fond = `linear-gradient(135deg, ${C.blanc} 25%, ${C.bleuPale})`;

const Carton = ({ fin = false }: { fin?: boolean }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const valeurs = fin ? [0, 1, 1, 1] : [0, 1, 1, 0];
  const opacite = interpolate(frame, [0, 12, durationInFrames - demiTransition, durationInFrames - 1], valeurs);
  return (
    <AbsoluteFill style={{
      justifyContent: "center", alignItems: "center", gap: 28, textAlign: "center",
      background: C.bleuNuit, color: C.blanc,
    }}>
      <div style={{ display: "grid", justifyItems: "center", gap: 26, opacity: opacite, padding: "0 60px" }}>
        <LogoHorloge largeur={128} style={{ background: C.blanc, borderRadius: 32, padding: 18 }} />
        <div style={{ fontSize: 110, lineHeight: 1, fontWeight: 700, letterSpacing: "-0.06em" }}>Planner</div>
        {fin && <div style={{ fontSize: 58, fontWeight: 500 }}>L’école dans la poche</div>}
      </div>
    </AbsoluteFill>
  );
};

const PlanTelephone = ({ etape, source, sourceRelais }: {
  etape: Etape; source?: string; sourceRelais?: string;
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const vertical = height > width;
  const arrivee = spring({ frame, fps, durationInFrames: 18, config: { damping: 22, stiffness: 160 } });
  const sortie = interpolate(frame, [durationInFrames - demiTransition, durationInFrames - 1], [0, 1], interpolation);
  const opacite = interpolate(frame, [0, demiTransition], [0, 1], interpolation) * (1 - sortie);

  return (
    <AbsoluteFill style={{ background: fond }}>
      <AbsoluteFill style={{
        display: "grid",
        gridTemplateColumns: vertical ? "1fr" : "minmax(0, 1fr) 650px",
        gridTemplateRows: vertical ? "300px auto" : "auto",
        padding: vertical ? "86px 72px 0" : "0 112px 0 156px",
        alignItems: "center", justifyItems: vertical ? "center" : "start",
        gap: vertical ? 46 : 28, opacity: opacite,
      }}>
        <div style={{
          color: C.bleuNuit, textAlign: vertical ? "center" : "left",
          transform: `translateY(${(1 - arrivee) * 32 - sortie * 14}px)`,
        }}>
          <div style={{
            fontSize: vertical ? 78 : 96, lineHeight: 1.04, fontWeight: 700,
            letterSpacing: "-0.06em", textWrap: "balance",
          }}>
            {etape.titre}
          </div>
          <div style={{
            marginTop: vertical ? 22 : 28, maxWidth: vertical ? 840 : 760,
            color: C.encre, fontSize: vertical ? 39 : 43, lineHeight: 1.3, textWrap: "balance",
          }}>
            {etape.sousTitre}
          </div>
        </div>
        <div style={{ alignSelf: vertical ? "start" : "center", justifySelf: "center" }}>
          <TelephoneParcours etape={etape} source={source} sourceRelais={sourceRelais} vertical={vertical} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const ParcoursApplication = () => {
  const fichiers = new Set(getStaticFiles().map(({ name }) => name));
  const piste = "audio/parcours-application.wav";
  return (
    <AbsoluteFill style={{ fontFamily: `${POLICE}, system-ui, sans-serif`, background: C.bleuNuit }}>
      <Sequence from={0} durationInFrames={OUVERTURE} name="Ouverture · Planner">
        <Carton />
      </Sequence>
      {plans.map(({ etape, debut, duree }) => {
        const clip = `parcours/${etape.clip}`;
        const source = fichiers.has(clip) ? staticFile(clip) : undefined;
        const clipRelais = etape.relais && `parcours/${etape.relais.clip}`;
        const sourceRelais = clipRelais && fichiers.has(clipRelais) ? staticFile(clipRelais) : undefined;
        return (
          <Sequence key={debut} from={debut} durationInFrames={duree} name={etape.titre}>
            <PlanTelephone etape={etape} source={source} sourceRelais={sourceRelais} />
          </Sequence>
        );
      })}
      <Sequence from={DUREE_PARCOURS - FERMETURE} durationInFrames={FERMETURE} name="Fin · Planner">
        <Carton fin />
      </Sequence>
      {fichiers.has(piste) && (
        <Audio
          src={staticFile(piste)}
          volume={(frame) => interpolate(frame, [DUREE_PARCOURS - 36, DUREE_PARCOURS - 1], [0.24, 0], interpolation)}
        />
      )}
    </AbsoluteFill>
  );
};
