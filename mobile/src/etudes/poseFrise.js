/**
 * Mise en page de la frise verticale : le temps descend, mois par mois,
 * de la rentrée à la fin de l'année. Aucun titre n'est raccourci.
 * Nom distinct de FriseVerticale.jsx : Windows ne distingue pas la casse.
 */
import { ecartJours } from './friseAnnee';
import { natureDe } from './couleursFrise';

const iso = (valeur) => String(valeur || '').slice(0, 10);

/** Mois AAAA-MM de debut à fin, inclus. [] si une date manque. */
export const moisEntre = (debut, fin) => {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso(debut));
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso(fin));
  if (!a || !b || ecartJours(debut, fin) < 0) return [];
  const mois = [];
  let annee = Number(a[1]);
  let m = Number(a[2]);
  const finAnnee = Number(b[1]);
  const finMois = Number(b[2]);
  while (annee < finAnnee || (annee === finAnnee && m <= finMois)) {
    mois.push(`${annee}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      annee += 1;
    }
  }
  return mois;
};

/**
 * Mois montré à l'ouverture. Le mois du jour s'il tombe dans l'année,
 * sinon le premier mois. null si l'année n'a pas de bornes.
 */
export const moisDOuverture = (jour, debut, fin) => {
  const mois = moisEntre(debut, fin);
  if (!mois.length) return null;
  const j = iso(jour);
  if (!j || j < iso(debut) || j > iso(fin)) return mois[0];
  const cle = j.slice(0, 7);
  return mois.includes(cle) ? cle : mois[0];
};

const couvre = (element, cle) => {
  const debut = iso(element?.date_debut).slice(0, 7);
  const fin = iso(element?.date_fin || element?.date_debut).slice(0, 7);
  return Boolean(debut && fin) && cle >= debut && cle <= fin;
};

const ligneDe = (element) => ({
  cle: element.cle,
  genre: element.genre,
  id: element.id,
  type: element.type || '',
  nature: natureDe(element),
  titre: String(element.titre || ''),
  date_debut: iso(element.date_debut),
  date_fin: iso(element.date_fin || element.date_debut),
});

/**
 * Un bloc par mois. Le semestre pose sa bande sur chaque mois couvert,
 * et son titre y est recopié en entier. Les autres éléments sont au mois
 * de leur début. Le repère marque le mois du jour, sans devenir une ligne.
 */
export const poserFriseVerticale = (annee, elements) => {
  const debut = iso(annee?.date_debut);
  const fin = iso(annee?.date_fin);
  const cles = moisEntre(debut, fin);
  if (!cles.length) return { mois: [], moisOuverture: null };
  const liste = elements || [];
  const repere = liste.find((e) => e.genre === 'repere');
  const jour = repere ? iso(repere.date_debut) : '';
  const mois = cles.map((cle) => ({
    cle,
    semestres: liste.filter((e) => e.genre === 'semestre' && couvre(e, cle)).map(ligneDe),
    lignes: liste
      .filter((e) => e.genre !== 'repere' && e.genre !== 'semestre' && iso(e.date_debut).slice(0, 7) === cle)
      .map(ligneDe),
    aujourdhui: Boolean(jour) && jour.slice(0, 7) === cle,
    jour: jour && jour.slice(0, 7) === cle ? jour : null,
  }));
  return { mois, moisOuverture: moisDOuverture(jour, debut, fin) };
};

/** Vrai si la mise en page a coupé un titre (points de suspension). */
export const libelleTronque = (pose) => (pose?.mois || []).some((mois) =>
  [...(mois.semestres || []), ...(mois.lignes || [])].some((ligne) => /…|\.\.\.$/.test(ligne.titre)));
