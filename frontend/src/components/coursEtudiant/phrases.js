/**
 * Dates et phrases du cours de l'étudiant (COU-16, lot 3), communes à « Mes cours », au cours et à « À faire ».
 * Un instant s'écrit à l'heure de l'école, jamais dans le fuseau du navigateur (shared/dates.js).
 */
import { aujourdhui, localeEcran, maintenantEcole } from '../../../../shared/dates.js';
import { etatDevoir } from '../../../../shared/cours/flux.js';

const COURT = { day: 'numeric', month: 'short' };
const AVEC_JOUR = { weekday: 'short', ...COURT };
const LONG = { weekday: 'long', ...COURT };

const locale = (langue) => (langue === 'ar' ? 'ar-MA' : localeEcran(langue));
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

/** « 4 janv. » d'un jour AAAA-MM-JJ ou d'un instant ; '' si la date manque ou ne se lit pas. */
export const jour = (valeur, langue, options = COURT) => {
  if (!valeur) return '';
  const civil = typeof valeur === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valeur);
  const date = new Date(civil ? `${valeur}T12:00:00` : valeur);
  if (Number.isNaN(date.getTime())) return '';
  return (civil ? date : maintenantEcole(date)).toLocaleDateString(locale(langue), options);
};

/** « lun. 4 janv., 23:59 » */
export const jourEtHeure = (instant, langue) => {
  const date = jour(instant, langue, AVEC_JOUR);
  return date && `${date}, ${maintenantEcole(new Date(instant)).toLocaleTimeString(locale(langue), { hour: '2-digit', minute: '2-digit' })}`;
};

/** « aujourd’hui », sinon « 21 déc. » */
export const direJour = (instant, t, langue) => {
  const date = jour(instant, langue);
  return date && aujourdhui(instant) === aujourdhui() ? t('coursEtudiant.aujourdhui') : date;
};

/** « Lundi 28 déc., 08:30 » ; `court` : « Lun. 28 déc., 08:30, B12 » dans la liste des cours. */
export const direSeance = (seance, langue, { court = false } = {}) =>
  majuscule([jour(seance.date, langue, court ? AVEC_JOUR : LONG), seance.heure_debut?.slice(0, 5), court && seance.salle].filter(Boolean).join(', '));

/** « 3 devoirs à rendre, dont 1 en retard », d'après les comptes de classerAFaire. */
export const direAFaire = ({ nombre, nombreEnRetard }, t) => {
  if (!nombre) return t('coursEtudiant.aFaire.aucun');
  if (nombre === 1 && nombreEnRetard) return t('coursEtudiant.aFaire.unEnRetard');
  const total = t('coursEtudiant.aFaire.nombre', { count: nombre });
  return nombreEnRetard ? t('coursEtudiant.aFaire.dontRetard', { total, nombre: nombreEnRetard }) : total;
};

/**
 * Où en est un devoir : `{ ton, texte }`, `ton` valant 'retard', 'fait' ou null. « À rendre le lun. 4 janv., 23:59 »,
 * « En retard, dépôt ouvert jusqu’au… », « Non rendu, dépôt fermé », « Rendu le 18 déc. », « Rendu, note : 15/20 »,
 * « Rendu, validé sans note ».
 */
export const direDevoir = (d, t, langue, maintenant = new Date()) => {
  const dire = (cle, valeurs) => t(`coursEtudiant.devoir.${cle}`, valeurs);
  const etat = etatDevoir(d, maintenant);
  if (etat === 'aRendre') return { ton: null, texte: dire('avant', { date: jourEtHeure(d.date_limite, langue) }) };
  if (etat === 'ferme') return { ton: 'retard', texte: dire('ferme') };
  if (etat === 'retard') return { ton: 'retard', texte: d.date_fermeture ? dire('retardJusqua', { date: jourEtHeure(d.date_fermeture, langue) }) : dire('retardOuvert') };
  if (d.note !== null && d.note !== undefined) return { ton: 'fait', texte: dire('note', { note: Number(d.note).toLocaleString(locale(langue)) }) };
  if (d.traite) return { ton: 'fait', texte: dire('valideSansNote') };
  const date = jour(d.rendu_le, langue);
  const cle = d.en_retard ? 'renduEnRetard' : 'rendu';
  return { ton: 'fait', texte: date ? dire(`${cle}Le`, { date }) : dire(cle) };
};
