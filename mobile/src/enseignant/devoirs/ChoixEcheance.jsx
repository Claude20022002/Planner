// Rôle : un jour et une heure pour un devoir (COU-02) : date limite, fin des dépôts en retard, délai d'un étudiant. Mêmes règles partout : à venir, moins d'un an, à l'heure de l'école.
import { aujourdhui } from '../../../../shared/dates.js';
import ChampDate from '../../formulaire/ChampDate';
import Choix from '../../formulaire/Choix';
import { HEURES } from '../choixDate';

/** Une heure posée depuis le site (14:20) garde sa place : la première de la liste. */
const heuresAvec = (heure) => (HEURES.includes(heure) ? HEURES : [heure, ...HEURES]).map((h) => ({ id: h, nom: h }));

/** `valeur` : `{ jour, heure }` ; `onChanger` reçoit la valeur entière. */
export default function ChoixEcheance({ libelle, libelleHeure, valeur, erreur, onChanger }) {
  return (
    <>
      <ChampDate libelle={libelle} valeur={valeur.jour} min={aujourdhui()} erreur={erreur} onChoisir={(jour) => onChanger({ ...valeur, jour })} />
      <Choix libelle={libelleHeure} options={heuresAvec(valeur.heure)} valeur={valeur.heure} onChoisir={(heure) => onChanger({ ...valeur, heure })} defilant />
    </>
  );
}
