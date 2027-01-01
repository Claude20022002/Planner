/** Rôle : logique du catalogue des jeux du prof, sans écran : jeu de la semaine, rayons, recherche, jeux à reprendre (MOB-25 lot C). */
import { DOMAINES, JEUX, jeuParCode, libelle, rangerJeux } from '../../../../shared/jeux/catalogue.js';
import { accrocheDe } from '../../../../shared/jeux/accroches.js';

const JOUR_MS = 24 * 60 * 60 * 1000;

/** Adresse de l'image d'un jeu : le fichier porte son code. Un jeu ajouté avec son image n'a rien à déclarer ici. */
export const imageDuJeu = (code) => new URL(`../../../../shared/jeux/images/${code}.webp`, import.meta.url).href;

/** Complète les jeux de l'accueil (qui n'a ni domaine ni défis) avec le catalogue commun ; un code inconnu est omis. */
export const jeuxDuCatalogue = (jeux) => (jeux ?? []).flatMap((jeu) => {
  const ref = jeuParCode(jeu.code);
  return ref ? [{ ...jeu, cycles: ref.cycles, domaine: ref.domaine, defis: ref.defis }] : [];
});

/** Numéro de la semaine, du lundi au dimanche, au calendrier de l'ordinateur. Le 1er janvier 1970 était un jeudi. */
const numeroSemaine = (date) => Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / JOUR_MS + 3) / 7);

/** Le jeu à la une : un par semaine, dans l'ordre du catalogue. Le même toute la semaine. */
export const jeuDeLaSemaine = (jeux, date = new Date()) => {
  const ordre = JEUX.flatMap((ref) => jeux.filter((jeu) => jeu.code === ref.code));
  return ordre.length ? ordre[numeroSemaine(date) % ordre.length] : null;
};

/** Jeux commencés et pas finis. */
export const jeuxAReprendre = (jeux) => jeux.filter(({ progression: p }) => p?.reussis > 0 && p.reussis < p.total);

/** Un rayon par domaine, dans l'ordre du catalogue ; un domaine sans jeu n'a pas de rayon. Un jeu de deux cycles n'y est qu'une fois. */
export const rayonsDesJeux = (jeux) => {
  const ranges = rangerJeux(jeux).flatMap((cycle) => cycle.domaines);
  return DOMAINES.flatMap(({ code, titre }) => {
    const duDomaine = [...new Set(ranges.filter((r) => r.domaine === code).flatMap((r) => r.jeux))];
    return duDomaine.length ? [{ code, titre, jeux: duDomaine }] : [];
  });
};

const simplifier = (texte) => String(texte ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Phrase courte d'un jeu ; un jeu sans accroche garde son résumé. */
export const phraseDuJeu = (jeu, langue) => accrocheDe(jeu.code, langue) || libelle(jeu.resume, langue);

/** Recherche dans le titre, l'accroche et le résumé, sans tenir compte des accents ni de la casse ; tous les mots doivent y être. */
export const chercherJeux = (jeux, texte, langue) => {
  const mots = simplifier(texte).split(/\s+/).filter(Boolean);
  return jeux.filter((jeu) => {
    const contenu = simplifier(`${libelle(jeu.titre, langue)} ${accrocheDe(jeu.code, langue)} ${libelle(jeu.resume, langue)}`);
    return mots.every((mot) => contenu.includes(mot));
  });
};
