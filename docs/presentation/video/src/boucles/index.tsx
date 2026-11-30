// Boucles de démonstration montées à partir des captures réelles du frontend Planner.
import React from "react";
import { AbsoluteFill, Composition, Img, interpolate, registerRoot, staticFile, useCurrentFrame } from "remotion";

type Point = { x: number; y: number; width: number; height: number };
type Etat = { fichier: string; cible: Point; images: number; clic?: boolean };
type Props = { etats: Etat[] };

const largeur = 800;
const hauteur = 500;
const largeurSource = 1440;
const hauteurSource = 900;
const zoom = 0.67;
const borner = (n: number, max: number) => Math.max(0, Math.min(n, max));

const Boucle: React.FC<Props> = ({ etats }) => {
  const image = useCurrentFrame();
  let debut = 0;
  const etat = etats.find((e) => {
    if (image < debut + e.images) return true;
    debut += e.images;
    return false;
  });
  if (!etat) return null;
  const t = image - debut;
  const { x, y, width, height } = etat.cible;
  const cibleX = (x + Math.min(width, 320) * 0.5) * zoom;
  const cibleY = (y + Math.min(height, 260) * 0.5) * zoom;
  const gauche = largeurSource * zoom - largeur;
  const haut = borner(cibleY - hauteur * 0.46, hauteurSource * zoom - hauteur);
  const clic = etat.images - 5;
  const avance = interpolate(t, [Math.max(0, clic - 13), clic], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const curseur = { x: borner(cibleX - gauche - (1 - avance) * 36, largeur - 26), y: cibleY - haut + (1 - avance) * 20 };
  return (
    <AbsoluteFill style={{ backgroundColor: "#f3f6fc", overflow: "hidden" }}>
      <Img src={staticFile(etat.fichier)} style={{ position: "absolute", left: -gauche, top: -haut,
        width: largeurSource * zoom, height: hauteurSource * zoom }} />
      {etat.clic && t >= clic - 13 && (
        <svg width="26" height="32" viewBox="0 0 26 32"
          style={{ position: "absolute", left: curseur.x, top: curseur.y }}>
          <path d="M2 2v22l6-6 5 10 4-2-5-10h10Z" fill="#1a2a6c" stroke="#f6f8ff" strokeWidth="2" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <Composition id="BoucleEmploiDuTemps" component={Boucle} width={largeur} height={hauteur} fps={20}
    durationInFrames={120} defaultProps={{ etats: [] }}
    calculateMetadata={({ props }) => ({ durationInFrames: props.etats.reduce((total, e) => total + e.images, 0) || 120 })} />
);

registerRoot(Root);
