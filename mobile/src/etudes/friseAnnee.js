/**
 * Géométrie de la frise de l'année.
 *
 * L'année va de date_debut à date_fin. Les semestres sont des phases :
 * le toucher ouvre un panneau, jamais /evenement/ avec un id_periode.
 * Les vacances et les périodes d'examens sont des bandes. Les fériés
 * et les journées (ramadan, stage, autre) sont des jalons. Aujourd'hui
 * est un repère : il a un nom, et il n'ouvre rien.
 */
import { routeEvenement } from '../evenement/ouvrir';

const MS_JOUR = 86400000;

const iso = (valeur) => String(valeur || '').slice(0, 10);

/** Minuit UTC d'une date AAAA-MM-JJ, ou null. */
export const jourUtc = (valeur) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso(valeur));
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
};

/** Jours entre deux dates. 0 si l'une manque. */
export const ecartJours = (debut, fin) => {
  const a = jourUtc(debut);
  const b = jourUtc(fin);
  if (a == null || b == null) return 0;
  return Math.round((b - a) / MS_JOUR);
};

/**
 * Place d'une date dans l'année, de 0 (le début) à 1 (la fin).
 * Une date hors bornes est ramenée au bord. Une année vide vaut 0.
 */
export const partAnnee = (date, debut, fin) => {
  const total = ecartJours(debut, fin);
  if (total <= 0) return 0;
  return Math.min(1, Math.max(0, ecartJours(debut, date) / total));
};

const titreDe = (e) => e.titre || e.libelle || e.code || '';

const comparer = (a, b) =>
  String(a.date_debut).localeCompare(String(b.date_debut))
  || String(a.titre).localeCompare(String(b.titre))
  || String(a.cle).localeCompare(String(b.cle));

const evenement = (e, genre) => ({
  cle: `e-${e.id}`,
  genre,
  id: e.id,
  titre: titreDe(e),
  type: e.type || '',
  date_debut: iso(e.date_debut),
  date_fin: iso(e.date_fin || e.date_debut),
});

const semestre = (p) => ({
  cle: `s-${p.id ?? p.code}`,
  genre: 'semestre',
  id: p.id,
  titre: titreDe(p),
  type: '',
  code: p.code || '',
  date_debut: iso(p.date_debut),
  date_fin: iso(p.date_fin || p.date_debut),
});

/**
 * Éléments dans l'ordre des dates. Le repère n'est posé que si le jour
 * tombe dans l'année, bornes comprises. `jour` prime sur `calendrier.aujourdhui`.
 */
export const elementsFrise = (calendrier, jour) => {
  const cal = calendrier || {};
  const liste = [
    ...(cal.periodes || []).map(semestre),
    ...(cal.vacances || []).map((e) => evenement(e, 'bande')),
    ...(cal.periodesExamens || []).map((e) => evenement(e, 'bande')),
    ...(cal.feries || []).map((e) => evenement(e, 'jalon')),
    ...(cal.autres || []).map((e) => evenement(e, 'jalon')),
  ];
  const annee = cal.annee;
  const aujourdhui = iso(jour || cal.aujourdhui);
  const debut = iso(annee?.date_debut);
  const fin = iso(annee?.date_fin);
  if (aujourdhui && debut && fin && aujourdhui >= debut && aujourdhui <= fin) {
    liste.push({
      cle: 'aujourdhui',
      genre: 'repere',
      id: null,
      titre: '',
      type: '',
      date_debut: aujourdhui,
      date_fin: aujourdhui,
    });
  }
  liste.sort(comparer);
  return liste;
};

/**
 * Route d'ouverture. Seule une bande ou un jalon qui a un id d'événement.
 * Un semestre (son id est un id_periode) et le repère renvoient null.
 */
export const routeElement = (element) => {
  if (!element || (element.genre !== 'bande' && element.genre !== 'jalon')) return null;
  return routeEvenement(element.id);
};

/** `panneau` pour un semestre, `route` pour un événement, `rien` pour le repère. */
export const ouverture = (element) => {
  if (!element || element.genre === 'repere') return { genre: 'rien' };
  if (element.genre === 'semestre') return { genre: 'panneau' };
  const route = routeElement(element);
  return route ? { genre: 'route', route } : { genre: 'rien' };
};

/** Voie la plus basse encore libre. Deux dates qui se touchent ne partagent pas une voie. */
const poserVoies = (liste) => {
  const occupe = [];
  return liste.map((el) => {
    const fin = el.date_fin || el.date_debut;
    let voie = occupe.findIndex((jusqua) => el.date_debut > jusqua);
    if (voie < 0) {
      voie = occupe.length;
      occupe.push(fin);
    } else {
      occupe[voie] = fin;
    }
    return { ...el, voie };
  });
};

export const PX_PAR_JOUR = 8;
export const MARGE = 16;
export const HAUT_VOIE = 40;
export const HAUT_JALON = 44;
export const ECART = 8;
export const HAUT_REPERE = 44;

const xDepuisLeDebut = (date, debut, fin, largeur) =>
  MARGE + partAnnee(date, debut, fin) * (largeur - MARGE * 2);

const placeBande = (el, y0, debut, fin, largeur) => {
  const x1 = xDepuisLeDebut(el.date_debut, debut, fin, largeur);
  const x2 = xDepuisLeDebut(el.date_fin, debut, fin, largeur);
  return {
    x: x1,
    y: y0 + el.voie * HAUT_VOIE,
    w: Math.max(x2 - x1, 2),
    h: HAUT_VOIE - ECART,
    voie: el.voie,
  };
};

/**
 * Places sur le dessin, dans l'ordre des dates. Les jalons sont des points
 * (largeur 0) : l'écran leur donne une cible tactile. `libellesSurLeDessin`
 * réserve une ligne pour le nom du repère, au-dessus des phases.
 */
export const dessinerFrise = (annee, elements, { libellesSurLeDessin = true } = {}) => {
  const liste = elements || [];
  const debut = iso(annee?.date_debut);
  const fin = iso(annee?.date_fin);
  if (!debut || !fin || ecartJours(debut, fin) <= 0) {
    return { largeur: 0, hauteur: 0, places: [], xRepere: null };
  }
  const largeur = ecartJours(debut, fin) * PX_PAR_JOUR + MARGE * 2;
  const semestres = poserVoies(liste.filter((e) => e.genre === 'semestre'));
  const bandes = poserVoies(liste.filter((e) => e.genre === 'bande'));
  const nSem = semestres.reduce((m, e) => Math.max(m, e.voie + 1), 0);
  const nBandes = bandes.reduce((m, e) => Math.max(m, e.voie + 1), 0);
  const aUnRepere = liste.some((e) => e.genre === 'repere');
  const aDesJalons = liste.some((e) => e.genre === 'jalon');
  let y = MARGE;
  const yRepere = libellesSurLeDessin && aUnRepere ? y : null;
  if (yRepere != null) y += HAUT_REPERE;
  const ySem = y;
  y += nSem * HAUT_VOIE;
  if (nSem && nBandes) y += ECART;
  const yBandes = y;
  y += nBandes * HAUT_VOIE;
  if ((nSem || nBandes) && aDesJalons) y += ECART;
  const yJalons = y;
  if (aDesJalons) y += HAUT_JALON;
  const hauteur = y + MARGE;
  const parCle = new Map();
  semestres.forEach((el) => parCle.set(el.cle, placeBande(el, ySem, debut, fin, largeur)));
  bandes.forEach((el) => parCle.set(el.cle, placeBande(el, yBandes, debut, fin, largeur)));
  liste.forEach((el) => {
    if (el.genre !== 'jalon' && el.genre !== 'repere') return;
    const surLaLigne = el.genre === 'repere' && yRepere != null;
    parCle.set(el.cle, {
      x: xDepuisLeDebut(el.date_debut, debut, fin, largeur),
      y: surLaLigne ? yRepere : yJalons,
      w: 0,
      h: surLaLigne ? HAUT_REPERE : HAUT_JALON,
      voie: 0,
    });
  });
  const places = liste.map((el) => ({ ...el, ...parCle.get(el.cle) }));
  const repere = places.find((e) => e.genre === 'repere');
  return { largeur, hauteur, places, xRepere: repere ? repere.x : null };
};
