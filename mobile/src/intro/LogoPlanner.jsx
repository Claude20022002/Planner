// Rôle : logo Planner « à l'horloge » en couches SVG (fixe sur la connexion, animé par l'ouverture).
import Svg, { G, Path } from 'react-native-svg';
import { AIGUILLES, COULEUR_AIGUILLES, COULEUR_PAGES, CORPS, GRADUATIONS, PAGES, VIEWBOX, dimensions } from './horloge';

/** Une couche : un SVG au cadrage du logo officiel, de la largeur demandée */
export function Calque({ largeur, children }) {
  const d = dimensions(largeur);
  return (
    <Svg width={d.largeur} height={d.hauteur} viewBox={VIEWBOX}>
      {children}
    </Svg>
  );
}

/** Une page du livre ; la page de droite est le miroir de celle de gauche autour du dos */
export function Page({ page }) {
  return (
    <G fill={COULEUR_PAGES} transform={page.miroir ? 'translate(1440 0) scale(-1 1)' : undefined}>
      <Path d={page.d} />
    </G>
  );
}

/** Corps du livre et cadran avec ses graduations, sans les aiguilles */
export function Cadran() {
  return (
    <>
      {CORPS.map((piece) => (
        <Path key={piece.d} d={piece.d} fill={piece.couleur} />
      ))}
      <Path d={GRADUATIONS} stroke={COULEUR_AIGUILLES} strokeOpacity={0.5} strokeWidth={10} strokeLinecap="round" fill="none" />
    </>
  );
}

/** Une aiguille, « heures » ou « minutes » */
export function Aiguille({ nom }) {
  return <Path d={AIGUILLES[nom]} stroke={COULEUR_AIGUILLES} strokeWidth={32} strokeLinecap="round" fill="none" />;
}

/** Logo complet, à l'arrêt : décoratif (le nom du produit est écrit à côté) */
export default function LogoPlanner({ largeur = 120 }) {
  return (
    <Calque largeur={largeur}>
      {PAGES.map((page, i) => (
        <Page key={i} page={page} />
      ))}
      <Cadran />
      <Aiguille nom="heures" />
      <Aiguille nom="minutes" />
    </Calque>
  );
}
