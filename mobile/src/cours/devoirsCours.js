// Rôle : les devoirs avec fichier vus depuis un cours (MOB-24, lot D1) : ceux du cours, leur phrase, et la prochaine échéance de chaque cours ; sans rendu.
import { remplir } from '../etudes/textes';
import { jour, jourEtHeure } from '../quand';

const LONG = { weekday: 'short', day: 'numeric', month: 'short' };
const parDate = (a, b) => new Date(a.date_limite) - new Date(b.date_limite);
const duCours = (devoirs, idCours) => (devoirs ?? []).filter((d) => String(d.module?.id_cours ?? d.id_cours ?? '') === String(idCours));

/** Les devoirs d'un cours : à rendre d'abord, du plus proche au plus lointain, puis les rendus, le dernier en tête ; seulement ce que la ligne montre, car la copie reste sur le téléphone */
export const devoirsATrier = (devoirs, idCours) => {
  const siens = duCours(devoirs, idCours).map(({ id, titre, date_limite, rendu, en_retard, note }) => ({ id, titre, date_limite, rendu, en_retard, note }));
  return [...siens.filter((d) => !d.rendu).sort(parDate), ...siens.filter((d) => d.rendu).sort((a, b) => parDate(b, a))];
};

/** « À rendre le lun. 4 janv., 23 h 59 », « En retard… », « Rendu », « Rendu, note : 15/20 » */
export const direDevoir = (d, tx, langue, maintenant = new Date()) => {
  if (d.rendu && d.note !== null && d.note !== undefined) return remplir(tx.note, { note: d.note });
  if (d.rendu) return d.en_retard ? tx.renduEnRetard : tx.rendu;
  const enRetard = new Date(d.date_limite) <= maintenant;
  return remplir(enRetard ? tx.enRetard : tx.avant, { date: jourEtHeure(d.date_limite, langue, LONG) });
};

/**
 * Pose sur chaque cours `echeances`, les dates des devoirs encore à rendre. Devoirs non lus (null) :
 * celles de la copie `ancienne`, pour qu'une coupure n'efface pas une échéance.
 */
export const poserEcheances = (cours, devoirs, ancienne) => cours.map((c) => {
  const dates = devoirs
    ? duCours(devoirs, c.id_cours).filter((d) => !d.rendu).sort(parDate).map((d) => d.date_limite)
    : ancienne?.find((a) => a.id_cours === c.id_cours)?.echeances;
  return dates?.length ? { ...c, echeances: dates } : c;
});

/** « À rendre le 4 janv. » pour la prochaine échéance du cours, ou '' (les dates passées ne comptent pas) */
export const direEcheance = (cours, tx, langue, maintenant = new Date()) => {
  const prochaine = (cours.echeances ?? []).find((d) => new Date(d) > maintenant);
  return prochaine ? remplir(tx.avant, { date: jour(prochaine, langue) }) : '';
};
