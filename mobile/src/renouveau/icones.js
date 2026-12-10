// Rôle : icônes du renouveau : Lucide, importées une par une (Metro n'élague pas : l'import groupé embarque
// toutes les icônes, +2,6 Mo mesurés le 9 déc., EP-19). Décoratives par défaut : le texte voisin dit ce
// qu'elles veulent dire, ou le composant leur donne un nom accessible.
import { createElement } from 'react';
import { I18nManager } from 'react-native';
import Alerte from 'lucide-react-native/icons/circle-alert';
import Boite from 'lucide-react-native/icons/inbox';
import Calendrier from 'lucide-react-native/icons/calendar-days';
import CoeurCalendrier from 'lucide-react-native/icons/calendar-heart';
import Camera from 'lucide-react-native/icons/camera';
import CameraBarree from 'lucide-react-native/icons/camera-off';
import ChevronDroit from 'lucide-react-native/icons/chevron-right';
import ChevronGauche from 'lucide-react-native/icons/chevron-left';
import Cle from 'lucide-react-native/icons/key-round';
import Cloche from 'lucide-react-native/icons/bell';
import ClocheBarree from 'lucide-react-native/icons/bell-off';
import Coche from 'lucide-react-native/icons/circle-check';
import CocheSimple from 'lucide-react-native/icons/check';
import CodeQr from 'lucide-react-native/icons/qr-code';
import Drapeau from 'lucide-react-native/icons/flag';
import Ecole from 'lucide-react-native/icons/school';
import Fermer from 'lucide-react-native/icons/x';
import FlecheDroite from 'lucide-react-native/icons/arrow-right';
import Horloge from 'lucide-react-native/icons/clock';
import Info from 'lucide-react-native/icons/info';
import Lieu from 'lucide-react-native/icons/map-pin';
import Liste from 'lucide-react-native/icons/list';
import Livre from 'lucide-react-native/icons/book-open';
import Lune from 'lucide-react-native/icons/moon';
import Maison from 'lucide-react-native/icons/house';
import Megaphone from 'lucide-react-native/icons/megaphone';
import Oeil from 'lucide-react-native/icons/eye';
import OeilBarre from 'lucide-react-native/icons/eye-off';
import Palmier from 'lucide-react-native/icons/tree-palm';
import Rafraichir from 'lucide-react-native/icons/refresh-cw';
import SansReseau from 'lucide-react-native/icons/wifi-off';
import Scan from 'lucide-react-native/icons/scan-line';
import Utilisateurs from 'lucide-react-native/icons/users';
import Valise from 'lucide-react-native/icons/briefcase';

export const ICONES = Object.freeze({
  alerte: Alerte,
  boite: Boite,
  calendrier: Calendrier,
  camera: Camera,
  cameraBarree: CameraBarree,
  chevronDroit: ChevronDroit,
  chevronGauche: ChevronGauche,
  cle: Cle,
  cloche: Cloche,
  clocheBarree: ClocheBarree,
  coche: Coche,
  cocheSimple: CocheSimple,
  codeQr: CodeQr,
  coeurCalendrier: CoeurCalendrier,
  drapeau: Drapeau,
  ecole: Ecole,
  fermer: Fermer,
  flecheDroite: FlecheDroite,
  horloge: Horloge,
  info: Info,
  lieu: Lieu,
  liste: Liste,
  livre: Livre,
  lune: Lune,
  maison: Maison,
  megaphone: Megaphone,
  oeil: Oeil,
  oeilBarre: OeilBarre,
  palmier: Palmier,
  rafraichir: Rafraichir,
  sansReseau: SansReseau,
  scan: Scan,
  utilisateurs: Utilisateurs,
  valise: Valise,
});

/**
 * Chevron de navigation : il suit le sens de lecture. « avant » va vers la droite en français et vers la
 * gauche en arabe (RI-41) ; « arriere » fait l'inverse.
 */
export const chevron = (sens) => {
  const versDroite = sens === 'avant' ? !I18nManager.isRTL : I18nManager.isRTL;
  return versDroite ? ICONES.chevronDroit : ICONES.chevronGauche;
};

/**
 * Les deux chevrons, prêts à rendre : un composant ne peut pas être créé pendant un rendu, et le sens de
 * lecture doit être relu à chaque rendu.
 */
export function ChevronAvant(props) {
  return createElement(chevron('avant'), props);
}

export function ChevronArriere(props) {
  return createElement(chevron('arriere'), props);
}
