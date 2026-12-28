// Rôle : liste publique et décision de la garde de session de toute la pile.
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { Redirect, usePathname, useRouter } from 'expo-router';
import { origine } from '../config';
import { useTheme } from '../theme';
import { useAuth } from './AuthContext';

const PUBLIQUES = new Set(['/connexion', '/installation', '/mot-de-passe-oublie', '/reinitialiser-mot-de-passe']);

let cheminGarde = null;

/** Chemin sans query ni barre finale, pour comparer à la liste. */
export const cheminNormalise = (chemin) => {
  const brut = String(chemin ?? '/').split('?')[0];
  if (brut.length > 1 && brut.endsWith('/')) return brut.slice(0, -1);
  return brut || '/';
};

/** Écran joignable sans session métier. Le premier accès seulement pendant motDePasseAChanger. */
export const estPublic = (chemin, etat) => {
  const c = cheminNormalise(chemin);
  if (PUBLIQUES.has(c)) return true;
  return c === '/changer-mot-de-passe' && etat === 'motDePasseAChanger';
};

/** Décision unique : rien pendant le chargement, sinon une redirection ou l’écran demandé. */
export const deciderGarde = ({ etat, chemin, aOrigine }) => {
  if (etat === 'chargement') return { rien: true };
  const c = cheminNormalise(chemin);
  if (etat === 'motDePasseAChanger') {
    return c === '/changer-mot-de-passe' ? {} : { vers: '/changer-mot-de-passe' };
  }
  if (etat !== 'connecte') {
    if (estPublic(c, etat)) return {};
    return { vers: aOrigine ? '/connexion' : '/installation', garder: chemin };
  }
  return {};
};

export const garderChemin = (chemin) => {
  if (!chemin || estPublic(chemin, 'deconnecte')) return;
  cheminGarde = chemin;
};

export const prendreCheminGarde = () => {
  const suite = cheminGarde;
  cheminGarde = null;
  return suite;
};

/** Enveloppe la pile : sans session, un écran hors liste va à la connexion ou à l’installation. */
export function GardeSession({ children }) {
  const { etat, depart } = useAuth();
  const chemin = usePathname();
  const router = useRouter();
  const { couleurs } = useTheme();
  const decision = deciderGarde({ etat, chemin, aOrigine: Boolean(origine()) });
  const retourFait = useRef(false);

  useEffect(() => {
    // Un départ voulu ne garde rien : le compte suivant arrive sur l'accueil, pas sur la page quittée
    if (decision.garder && !depart) garderChemin(decision.garder);
  }, [decision.garder, depart]);

  useEffect(() => {
    if (etat !== 'connecte' || retourFait.current) return undefined;
    const suite = prendreCheminGarde();
    if (suite && !estPublic(suite, etat)) {
      retourFait.current = true;
      router.replace(suite);
    }
    return undefined;
  }, [etat, router]);

  if (decision.rien) return <View style={{ flex: 1, backgroundColor: couleurs.fond }} />;
  if (decision.vers && cheminNormalise(chemin) !== decision.vers) return <Redirect href={decision.vers} />;
  return children;
}
