// Rôle : erreurs d'un formulaire, champ par champ : les montrer, les annoncer une fois, ramener l'écran au premier champ en cause, effacer celle du champ corrigé.
import { useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { annoncer } from '../ui/annoncer';

const MARGE = 24;

/**
 * `defile` se pose sur la ScrollView, `placer(cle)` sur chaque champ. `montrer(erreurs, rappel)` :
 * { champ: phrase } ; avec plusieurs erreurs, l'écran remonte en haut, où se lit le rappel.
 * La place d'un champ se mesure dans son parent : tous les champs sont côte à côte dans le premier
 * bloc de la ScrollView, jamais dans un bloc imbriqué (formulaires-erreurs.test.js le vérifie).
 */
export default function useErreursChamps() {
  const [erreurs, setErreurs] = useState({});
  const defile = useRef(null);
  const places = useRef({});
  const reduire = useReducedMotion();

  const montrer = (nouvelles, rappel) => {
    setErreurs(nouvelles);
    const cles = Object.keys(nouvelles);
    if (!cles.length) return;
    annoncer(cles.length > 1 ? `${rappel} ${nouvelles[cles[0]]}` : nouvelles[cles[0]]);
    const haut = cles.length > 1 ? 0 : Math.max(0, (places.current[cles[0]] ?? 0) - MARGE);
    defile.current?.scrollTo?.({ y: haut, animated: !reduire });
  };

  /** Le champ change : son erreur n'est plus vraie */
  const corriger = (cle) => setErreurs((e) => {
    if (!e[cle]) return e;
    const { [cle]: _corrigee, ...reste } = e;
    return reste;
  });

  const noter = (cle, evenement) => { places.current[cle] = evenement.nativeEvent.layout.y; };
  const placer = (cle) => (evenement) => noter(cle, evenement);

  return { erreurs, nombre: Object.keys(erreurs).length, montrer, corriger, placer, defile };
}
