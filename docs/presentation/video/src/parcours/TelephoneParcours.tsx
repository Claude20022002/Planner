// Cadre, prise portrait, zoom et repère de toucher du parcours étudiant.
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, useCurrentFrame } from "remotion";
import { C, COURBE, OMBRE } from "../accueil/charte";
import { BanniereNotification } from "./BanniereNotification";
import { enImages, type Etape } from "./plans";

const interpolation = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: COURBE } as const;

export const TelephoneParcours = ({ etape, source, sourceRelais, vertical }: {
  etape: Etape; source?: string; sourceRelais?: string; vertical: boolean;
}) => {
  const frame = useCurrentFrame();
  const { zoom, point, banniere } = etape;
  const instantZoom = enImages(zoom?.a ?? 0);
  const finZoom = zoom?.b !== undefined ? Math.max(enImages(zoom.b - zoom.a), 25) : 54;
  const echelle = zoom && source
    ? interpolate(frame - instantZoom, [0, 12, finZoom - 12, finZoom], [1, zoom.echelle, zoom.echelle, 1], interpolation)
    : 1;
  // L’origine du zoom garde le détail sous le repère du geste pendant le grossissement.
  const origine = zoom ? `${zoom.x * 100}% ${zoom.y * 100}%` : "center";
  const progressionToucher = (frame - enImages(point?.a ?? 0)) / 18;
  const relais = etape.relais;
  const instantRelais = enImages(relais?.a ?? 0);
  const volet = relais ? interpolate(frame - instantRelais, [0, 20], [100, 0], interpolation) : 100;

  return (
    <div style={{
      position: "relative", height: vertical ? 1360 : 920, aspectRatio: "9 / 19.5",
      boxSizing: "border-box", border: `${vertical ? 14 : 11}px solid ${C.encre}`,
      borderRadius: vertical ? 66 : 48, overflow: "hidden", isolation: "isolate",
      color: C.encre, background: C.ecran, boxShadow: OMBRE.appareil,
      fontSize: vertical ? 30 : 21,
    }}>
      <AbsoluteFill style={{ transform: `scale(${echelle})`, transformOrigin: origine }}>
        {source ? (
          <OffthreadVideo
            src={source}
            trimBefore={enImages(etape.debut)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        ) : (
          <AbsoluteFill style={{
            justifyContent: "center", alignItems: "center", padding: "10%", textAlign: "center",
            background: `linear-gradient(145deg, ${C.blanc}, ${C.bleuPale})`,
          }}>
            <div style={{ color: C.grisTexte, marginBottom: 14 }}>Prise en attente</div>
            <div style={{ color: C.bleuNuit, fontWeight: 700, fontSize: "1.45em" }}>{etape.titre}</div>
          </AbsoluteFill>
        )}
        {relais && sourceRelais && (
          <Sequence from={instantRelais} layout="none">
            <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${volet}%)` }}>
              <OffthreadVideo
                src={sourceRelais}
                trimBefore={enImages(relais.debut)}
                muted
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </AbsoluteFill>
          </Sequence>
        )}
        {source && etape.masque && (
          <div style={{
            position: "absolute", left: `${etape.masque.x * 100}%`, top: `${etape.masque.y * 100}%`,
            width: `${etape.masque.l * 100}%`, height: `${etape.masque.h * 100}%`,
            background: etape.masque.couleur,
          }} />
        )}
        {source && point && progressionToucher >= 0 && progressionToucher < 1 && (
          <div style={{
            position: "absolute", top: `${point.y * 100}%`, left: `${point.x * 100}%`,
            width: "1.4em", height: "1.4em", borderRadius: "50%",
            border: `3px solid ${C.bleu}`, background: C.bleuPale,
            boxShadow: `0 0 0 2px ${C.blanc}`,
            opacity: 1 - progressionToucher,
            transform: `translate(-50%, -50%) scale(${0.6 + progressionToucher * 1.2})`,
          }} />
        )}
      </AbsoluteFill>
      {banniere && <BanniereNotification banniere={banniere} />}
    </div>
  );
};
