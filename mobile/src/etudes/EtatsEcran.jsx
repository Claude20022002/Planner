// Rôle : états communs des écrans Études, rendus par le composant d'échec (lot 1, L3).
import EtatLecture from '../ui/EtatLecture';
import { heureCourte } from './format';
import { remplir } from './textes';

/** `tx` : les textes de l'écran (chargement, echec, reessayer, horsLigne) */
export default function EtatsEcran({ etat, donnees, tx, langue, onReessayer }) {
  if (etat.horsLigne && donnees?.misAJour) {
    return <EtatLecture etat="horsLigne" phrase={remplir(tx.horsLigne, { heure: heureCourte(donnees.misAJour, langue) })} heure={donnees.misAJour} />;
  }
  if (etat.chargement && !donnees) return <EtatLecture etat="chargement" libelleChargement={tx.chargement} />;
  if (etat.erreur && !donnees) {
    return <EtatLecture etat="echec" phrase={tx.echec} libelleReessayer={tx.reessayer} onReessayer={onReessayer} />;
  }
  return null;
}
