// Rôle : phrases d'un semestre publié pour la carte et le détail. Aucun appel réseau.
import { localeEcran } from '../../../shared/dates.js';
import { dateLongue } from './format';
import { formaterNote, formaterNombreEvaluation } from './resultatsApi';
import { remplir } from './textes';

/** « 13,54 / 20 », ou le mot qui dit que la moyenne manque. */
export const moyennePublication = (valeur, tx, langue) => {
  if (valeur == null || valeur === '') return tx.moyenneIndisponible;
  const nombre = formaterNombreEvaluation(valeur, langue, { moyenne: true });
  return nombre ? remplir(tx.noteSur, { moyenne: nombre }) : tx.moyenneIndisponible;
};

/** Date civile, sans décalage de jour : le calendrier UTC, dans la langue de l'écran. */
export const dateCivile = (iso, langue) => {
  const jour = String(iso || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour)) return '';
  return new Date(`${jour}T00:00:00Z`).toLocaleDateString(localeEcran(langue), {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
};

/** « 12 / 20 » sur le barème de l'épreuve. */
export const noteSurBareme = (note, bareme, tx, langue) => {
  const gauche = formaterNote(note, langue);
  const droite = formaterNote(bareme, langue);
  if (!gauche || !droite) return tx.moyenneIndisponible;
  return remplir(tx.noteSurBareme, { note: gauche, bareme: droite });
};

/** Moyenne du module ou de la matière, sur l'échelle figée quand elle est connue. */
export const moyenneSurEchelle = (valeur, echelle, tx, langue) => {
  if (echelle == null || echelle === '') return moyennePublication(valeur, tx, langue);
  if (valeur == null || valeur === '') return tx.moyenneIndisponible;
  const nombre = formaterNombreEvaluation(valeur, langue, { moyenne: true });
  const bareme = formaterNote(echelle, langue);
  return nombre && bareme ? remplir(tx.noteSurBareme, { note: nombre, bareme }) : tx.moyenneIndisponible;
};

/** « Semestre 1, Niveau 1 », les morceaux vides retirés. */
export const titrePublication = (publication, tx) => [
  publication?.semestre_cursus !== '' && publication?.semestre_cursus != null
    ? remplir(tx.semestre, { semestre: publication.semestre_cursus }) : '',
  publication?.niveau !== '' && publication?.niveau != null
    ? remplir(tx.niveau, { niveau: publication.niveau }) : '',
].filter(Boolean).join(', ');

/** « 30 crédits », ou '' si le nombre manque. Le total du semestre n'est pas dans la réponse. */
export const creditsPublication = (valeur, tx, langue) => {
  const credits = formaterNombreEvaluation(valeur, langue);
  return credits !== '' ? remplir(tx.credits, { credits }) : '';
};

/** « Coefficient 4,5 », lu dans la maquette publiée par le serveur, ou '' s'il manque. Aucun calcul. */
export const coefficientPublication = (valeur, tx, langue) => {
  const coefficient = formaterNombreEvaluation(valeur, langue);
  return coefficient !== '' ? remplir(tx.coefficient, { coefficient }) : '';
};

/** Décision telle que la pastille l'écrit, ou ''. `etats` : le semestre, ou le module. */
export const decisionPublication = (decision, tx, etats = tx?.etats) => (
  decision && etats?.[decision] ? etats[decision] : ''
);

/** « Publié le … », sans point ajouté après une date déjà abrégée. `longue` : jour de la semaine. */
export const datePublication = (iso, tx, langue, { longue = false } = {}) => {
  if (!iso) return '';
  const date = longue
    ? dateLongue(iso, langue)
    : new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString(localeEcran(langue), {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  return remplir(tx.publieLe, { date });
};

/** Phrase lue pour la carte : la moyenne et la décision y sont en clair, pas seulement en gros chiffre. */
export const lecturePublication = ({ titre, date, moyenne, credits, decision, tx }) => [
  titre,
  date,
  remplir(tx.moyenneSemestre, { moyenne }),
  credits,
  decision ? remplir(tx.decision, { decision }) : '',
].filter(Boolean).join(', ');
