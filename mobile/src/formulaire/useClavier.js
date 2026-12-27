// Rôle : le clavier dans un écran de saisie (essai iPhone du 27 déc.) : dit s'il est ouvert, et garde le champ en cours visible dans la zone qui défile.
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, TextInput } from 'react-native';

const MARGE = 16;
// L'iPhone prévient avant le mouvement : la barre monte avec le clavier. Android ne prévient qu'après.
const [OUVRE, FERME] = Platform.OS === 'ios' ? ['keyboardWillShow', 'keyboardWillHide'] : ['keyboardDidShow', 'keyboardDidHide'];

/**
 * De combien défiler pour voir le champ : négatif vers le haut, 0 s'il se voit déjà.
 * `zone` et `champ` : `{ haut, hauteur }` dans la fenêtre. Un champ plus grand que la zone et qui la remplit ne bouge pas.
 */
export function decalagePour(zone, champ) {
  const dessus = champ.haut - (zone.haut + MARGE);
  const dessous = champ.haut + champ.hauteur - (zone.haut + zone.hauteur - MARGE);
  if (dessus < 0 && dessous > 0) return 0;
  if (dessus < 0) return dessus;
  return dessous > 0 ? Math.min(dessous, dessus) : 0;
}

const mesurer = (vue) => new Promise((rendre) => { vue.measureInWindow((_x, haut, _l, hauteur) => rendre({ haut, hauteur })); });

/** `defilement` : la référence du ScrollView. Rend `ouvert`, et `suivre` à poser sur le ScrollView (`{...suivre}`). */
export default function useClavier(defilement) {
  const [ouvert, setOuvert] = useState(false);
  const position = useRef(0);

  useEffect(() => {
    // Une fois le clavier posé, la zone a sa taille définitive : on peut mesurer
    const montrerChamp = async () => {
      const champ = TextInput.State.currentlyFocusedInput?.();
      const zone = defilement.current;
      if (!champ?.measureInWindow || !zone?.measureInWindow) return;
      const decalage = decalagePour(...(await Promise.all([mesurer(zone), mesurer(champ)])));
      if (decalage) defilement.current?.scrollTo({ y: Math.max(0, position.current + decalage), animated: true });
    };
    const ecoutes = [
      Keyboard.addListener(OUVRE, () => setOuvert(true)),
      Keyboard.addListener(FERME, () => setOuvert(false)),
      Keyboard.addListener('keyboardDidShow', montrerChamp),
    ];
    return () => ecoutes.forEach((e) => e.remove());
  }, [defilement]);

  const [suivre] = useState(() => ({
    scrollEventThrottle: 16,
    onScroll: (e) => { position.current = e.nativeEvent.contentOffset.y; },
  }));
  return { ouvert, suivre };
}
