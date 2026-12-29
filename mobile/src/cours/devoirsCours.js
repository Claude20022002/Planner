// Rôle : les devoirs avec fichier vus par l'étudiant (MOB-24, lot D1 ; COU-16) : ce qui en reste sur le téléphone, ceux d'un cours, leur phrase d'état et la prochaine échéance ; sans rendu.
import { etatDevoir, trierDevoirs } from '../../../shared/cours/flux.js';
import { remplir } from '../etudes/textes';
import { jour, jourEtHeure } from '../quand';

const LONG = { weekday: 'short', day: 'numeric', month: 'short' };

/** Seulement ce que les lignes montrent : la liste reste sur le téléphone, sans la consigne */
export const alleger = (d) => ({
  id: d.id,
  id_cours: d.module?.id_cours ?? d.id_cours ?? null,
  code_cours: d.module?.code ?? d.code_cours ?? null,
  nom_cours: d.module?.nom ?? d.nom_cours ?? '',
  titre: d.titre,
  date_limite: d.date_limite,
  date_fermeture: d.date_fermeture ?? null,
  depot_ouvert: d.depot_ouvert !== false,
  donne_le: d.donne_le ?? null,
  rendu: d.rendu === true,
  rendu_le: d.rendu_le ?? null,
  en_retard: d.en_retard === true,
  note: d.note ?? null,
  traite: d.traite === true,
  theme: d.theme ?? null,
  groupe: d.groupe ?? null,
  auteur: d.auteur ?? null,
});

/** Les devoirs d'un cours, dans l'ordre où ils se lisent */
export const devoirsDuCours = (devoirs, idCours, maintenant = new Date()) => trierDevoirs((devoirs ?? []).filter((d) => String(d.id_cours ?? '') === String(idCours)), maintenant);

const enChiffres = (note, langue) => ((langue ?? '').startsWith('en') ? String(note) : String(note).replace('.', ','));

/**
 * { ton, texte } : « À rendre le lun. 4 janv., 23 h 59 », « En retard, dépôt ouvert jusqu'au… », « Non rendu,
 * dépôt fermé », « Rendu le 18 déc. », « Rendu, note : 15/20 », « Rendu, validé sans note ». `ton` : retard, fait, ou null.
 */
export const direDevoir = (d, tx, langue, maintenant = new Date()) => {
  const etat = etatDevoir(d, maintenant);
  if (etat === 'aRendre') return { ton: null, texte: remplir(tx.avant, { date: jourEtHeure(d.date_limite, langue, LONG) }) };
  if (etat === 'ferme') return { ton: 'retard', texte: tx.ferme };
  if (etat === 'retard') return { ton: 'retard', texte: d.date_fermeture ? remplir(tx.retardJusqua, { date: jourEtHeure(d.date_fermeture, langue, LONG) }) : tx.retardOuvert };
  if (d.note !== null && d.note !== undefined) return { ton: 'fait', texte: remplir(tx.note, { note: enChiffres(d.note, langue) }) };
  if (d.traite) return { ton: 'fait', texte: tx.valideSansNote };
  const date = jour(d.rendu_le, langue);
  if (d.en_retard) return { ton: 'fait', texte: date ? remplir(tx.renduEnRetardLe, { date }) : tx.renduEnRetard };
  return { ton: 'fait', texte: date ? remplir(tx.renduLe, { date }) : tx.rendu };
};

/** « À rendre le 4 janv. » pour la prochaine échéance du cours, ou '' (les dates passées ne comptent pas) */
export const direEcheance = (devoirs, idCours, tx, langue, maintenant = new Date()) => {
  const prochain = devoirsDuCours(devoirs, idCours, maintenant).find((d) => etatDevoir(d, maintenant) === 'aRendre');
  return prochain ? remplir(tx.avant, { date: jour(prochain.date_limite, langue) }) : '';
};
