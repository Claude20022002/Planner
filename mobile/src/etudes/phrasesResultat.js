// Rôle : phrases d'un semestre publié pour la carte et le détail. Aucun appel réseau.
import { localeEcran } from '../../../shared/dates.js';
import { dateLongue } from './format';
import { formaterNombreEvaluation } from './resultatsApi';
import { remplir } from './textes';

/** « 13,54 / 20 », ou le mot qui dit que la moyenne manque. */
export const moyennePublication = (valeur, tx, langue) => {
  if (valeur == null || valeur === '') return tx.moyenneIndisponible;
  const nombre = formaterNombreEvaluation(valeur, langue, { moyenne: true });
  return nombre ? remplir(tx.noteSur, { moyenne: nombre }) : tx.moyenneIndisponible;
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
