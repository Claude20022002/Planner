/**
 * Ligne « Avant » ou « Après » d'une carte du volet Changements (EDT-09 E3b, correctif du 24 déc.), pure.
 * Le jour et les heures comme dans le message d'« Appliquer » (« lundi 18 janvier, de 09:00 à 10:30 ») ;
 * la salle seulement si elle diffère d'une ligne à l'autre ; jamais l'identifiant du créneau.
 * `t` lit les clés de `studioPlanification`.
 */
import { formaterDate, nomDe, nomDuJour } from './formats.js';
import { horaireDe } from './messagesAppliquer.js';

const salleDe = (etat) => etat?.id_salle ?? null;

/** `etat` : la ligne à écrire ; `autre` : l'autre ligne de la carte, pour savoir si la salle change. */
export const decrireLigne = ({ etat, autre, jeu, libelles, langue, t }) => {
  const date = etat?.date_seance;
  const jour = date ? `${nomDuJour(date, langue)} ${formaterDate(date, langue, { day: 'numeric', month: 'long' })}` : '';
  const horaire = horaireDe(jeu, etat);
  const heures = horaire?.heure_debut && horaire?.heure_fin
    ? t('appliquer.heures', { debut: horaire.heure_debut, fin: horaire.heure_fin })
    : '';
  const id = salleDe(etat);
  let salle = '';
  if (id !== salleDe(autre)) salle = id == null ? t('lot.sansSalle') : (nomDe(libelles, 'salle', id) ?? '');
  return [jour, heures, salle].filter(Boolean).join(', ');
};
