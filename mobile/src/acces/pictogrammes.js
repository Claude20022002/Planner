// Rôle : les huit pictogrammes de la nuée d'accès (MOB-17). Un seul jeu de tracés, le trait
// sans remplissage a un fill vide. Quatre couleurs de la charte, les mêmes en clair et en sombre.
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export const COULEURS = ['#17395C', '#2A679F', '#A6CAEE', '#FFFFFF'];

const [NUIT, BLEU, CLAIR, BLANC] = COULEURS;
const VIDE = 'none';

const DESSINS = {
  livre: () => (
    <>
      <Path d="M7 28c7-8 16-10 25-7v30c-9-3-18 0-25 7V28z" fill={CLAIR} stroke={NUIT} strokeWidth={2.5} strokeLinejoin="round" />
      <Path d="M32 21c9-3 18 0 25 7v30c-7-8-16-10-25-7V21z" fill={BLANC} stroke={NUIT} strokeWidth={2.5} strokeLinejoin="round" />
      <Path d="M30.5 22h3v30h-3z" fill={NUIT} />
      <Path d="M42 24h6v13l-3-2.2-3 2.2V24z" fill={BLEU} />
    </>
  ),
  horloge: () => (
    <>
      <Circle cx={32} cy={35} r={21} fill={CLAIR} />
      <Circle cx={32} cy={35} r={16.5} fill={BLANC} stroke={NUIT} strokeWidth={2.5} />
      <Path d="M32 35V23" fill={VIDE} stroke={NUIT} strokeWidth={3.2} strokeLinecap="round" />
      <Path d="M32 35h11" fill={VIDE} stroke={BLEU} strokeWidth={3.2} strokeLinecap="round" />
      <Rect x={28.5} y={8} width={7} height={8} rx={3.5} fill={NUIT} />
    </>
  ),
  cahier: () => (
    <>
      <Rect x={6} y={12} width={24} height={40} rx={4} fill={BLANC} stroke={NUIT} strokeWidth={2.5} />
      <Rect x={34} y={12} width={24} height={40} rx={4} fill={CLAIR} stroke={NUIT} strokeWidth={2.5} />
      <Path d="M12 24h12M12 32h12M12 40h9" fill={VIDE} stroke={CLAIR} strokeWidth={2.2} strokeLinecap="round" />
      <G fill={VIDE} stroke={NUIT} strokeWidth={2.3} strokeLinecap="round">
        <Path d="M27 18c6 0 6 8 0 8" />
        <Path d="M27 30c6 0 6 8 0 8" />
        <Path d="M27 42c6 0 6 8 0 8" />
      </G>
    </>
  ),
  crayon: () => (
    <G transform="rotate(-36, 32, 32)">
      <Rect x={6} y={27} width={9} height={12} rx={2.5} fill={CLAIR} stroke={NUIT} strokeWidth={2} />
      <Rect x={15} y={27} width={28} height={12} fill={BLANC} stroke={NUIT} strokeWidth={2} />
      <Rect x={36} y={27} width={7} height={12} fill={CLAIR} stroke={NUIT} strokeWidth={2} />
      <Path d="M43 27 L58 33 L43 39 Z" fill={BLANC} stroke={NUIT} strokeWidth={2} strokeLinejoin="round" />
      <Path d="M52 31 L58 33 L52 35 Z" fill={NUIT} />
    </G>
  ),
  toque: () => (
    <>
      <Path d="M18 30c0-3 6-8 14-8s14 5 14 8v8c0 7-6 13-14 13s-14-6-14-13z" fill={CLAIR} stroke={NUIT} strokeWidth={2.5} />
      <Rect x={4} y={18} width={56} height={13} rx={2} fill={BLANC} stroke={NUIT} strokeWidth={2.5} />
      <Circle cx={32} cy={18} r={3.2} fill={BLEU} stroke={NUIT} strokeWidth={1.7} />
      <Path d="M32 18c14 2 18 10 14 20" fill={VIDE} stroke={BLEU} strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M42 40v10M46 38v12M50 40v10" fill={VIDE} stroke={NUIT} strokeWidth={2} strokeLinecap="round" />
    </>
  ),
  calendrier: () => (
    <>
      <Rect x={12} y={16} width={40} height={40} rx={7} fill={BLANC} stroke={NUIT} strokeWidth={2.5} />
      <Path d="M12 23a7 7 0 0 1 7-7h26a7 7 0 0 1 7 7v6H12z" fill={CLAIR} />
      <Rect x={21} y={9} width={6} height={14} rx={3} fill={BLANC} stroke={NUIT} strokeWidth={2} />
      <Rect x={37} y={9} width={6} height={14} rx={3} fill={BLANC} stroke={NUIT} strokeWidth={2} />
      <G fill={NUIT}>
        <Circle cx={24} cy={38} r={2.1} />
        <Circle cx={32} cy={38} r={2.1} />
        <Circle cx={40} cy={38} r={2.1} />
        <Circle cx={24} cy={47} r={2.1} />
        <Circle cx={40} cy={47} r={2.1} />
      </G>
      <Circle cx={32} cy={47} r={2.6} fill={BLEU} />
    </>
  ),
  cloche: () => (
    <>
      <Rect x={29} y={7} width={6} height={9} rx={3} fill={CLAIR} stroke={NUIT} strokeWidth={2} />
      <Path d="M16 42c1.2-13 7.2-22 16-22s14.8 9 16 22z" fill={BLANC} stroke={NUIT} strokeWidth={2.5} strokeLinejoin="round" />
      <Rect x={12} y={39} width={40} height={8} rx={4} fill={CLAIR} stroke={NUIT} strokeWidth={2} />
      <Circle cx={32} cy={48} r={3.4} fill={NUIT} />
    </>
  ),
  etoile: () => (
    <Path d="M32 6l6.2 14.2L54 22.2 40.6 32.4 44.8 52 32 41.8 19.2 52 23.4 32.4 10 22.2l15.8-2z" fill={CLAIR} stroke={NUIT} strokeWidth={2.5} strokeLinejoin="round" />
  ),
};

export const NOMS = Object.keys(DESSINS);

/** Un pictogramme, côté en pixels. Le viewBox reste 64 : le trait suit la taille. */
export function Pictogramme({ nom, cote }) {
  const Dessin = DESSINS[nom];
  return (
    <Svg width={cote} height={cote} viewBox="0 0 64 64" accessible={false}>
      {Dessin ? Dessin() : null}
    </Svg>
  );
}
