import { filtrerOffres, formaterMontant, lienAutorise } from '../../../shared/offresStage.js';

/**
 * Offres de stage (STA-01) côté application : filtres, tri, carte et candidature.
 * La filière et le niveau partent sur GET /offres-stage (déjà prévus par le serveur).
 * La recherche, la ville, la période, la gratification et le tri restent sur le téléphone.
 * Période : en cours (le jour est dans l'intervalle, borne absente = ouverte), à venir
 * (début après le jour), passées (fin avant le jour). Gratification : avec un montant, ou sans.
 * Aucun seuil de prix : le chef n'en a pas fixé.
 */

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const FILTRES_PERIODE = ['toutes', 'enCours', 'aVenir', 'passees'];
export const FILTRES_GRATIFICATION = ['toutes', 'avec', 'sans'];
export const TRIS_OFFRES = ['recente', 'entreprise', 'debut'];

const jourIso = (valeur) => {
  const trouve = DATE.exec(String(valeur ?? ''));
  return trouve ? `${trouve[1]}-${trouve[2]}-${trouve[3]}` : null;
};

/** « 2026-09-01 » → « 01/09/2026 », ou null. */
export const dateOffre = (valeur) => {
  const trouvee = DATE.exec(String(valeur ?? ''));
  return trouvee ? `${trouvee[3]}/${trouvee[2]}/${trouvee[1]}` : null;
};

/** Prix tel que saisi, « 1 500 MAD », ou null. */
export const prixOffre = (offre) => formaterMontant(offre?.gratification, offre?.devise);

/** Période sans texte : { type: 'periode' | 'debut' | 'fin' | null, debut?, fin? }. */
export const periodeOffre = (offre) => {
  const debut = dateOffre(offre?.debut);
  const fin = dateOffre(offre?.fin);
  if (debut && fin) return { type: 'periode', debut, fin };
  if (debut) return { type: 'debut', debut };
  if (fin) return { type: 'fin', fin };
  return { type: null };
};

/** Filières présentes dans la liste, sans doublon : [{ id, nom }]. */
export const filieresDesOffres = (offres) => {
  const vues = new Map();
  (offres ?? []).forEach((offre) => {
    if (offre.id_filiere && offre.filiere && !vues.has(offre.id_filiere)) vues.set(offre.id_filiere, offre.filiere);
  });
  return [...vues].map(([id, nom]) => ({ id, nom })).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
};

/** Valeurs déjà écrites dans les offres (ville, niveau) : rien d'inventé. */
export const valeursDistinctes = (offres, champ) =>
  [...new Set((offres ?? []).map((offre) => (typeof offre?.[champ] === 'string' ? offre[champ].trim() : '')).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'fr')
  );

/** Recherche (titre, entreprise, ville) et filière : mêmes règles que le site. */
export const offresFiltrees = (offres, { recherche = '', idFiliere = null } = {}) => filtrerOffres(offres, { recherche, id_filiere: idFiliere });

/**
 * Chemin de la liste. Seuls la filière et le niveau y entrent : la ville, la période,
 * la gratification et le tri ne demandent pas une autre lecture.
 */
export const cheminOffres = ({ idFiliere = null, niveau = null } = {}) => {
  const morceaux = [];
  const id = Number(idFiliere);
  if (Number.isInteger(id) && id > 0) morceaux.push(`id_filiere=${id}`);
  const niveauLu = typeof niveau === 'string' ? niveau.trim() : '';
  if (niveauLu) morceaux.push(`niveau=${encodeURIComponent(niveauLu)}`);
  return morceaux.length ? `/offres-stage?${morceaux.join('&')}` : '/offres-stage';
};

/** Clé de cache de cette lecture. La liste complète reste `stages.offres`. */
export const cleCacheOffres = (filtres) => {
  const chemin = cheminOffres(filtres);
  return chemin === '/offres-stage' ? 'stages.offres' : `stages.offres.${chemin.slice('/offres-stage?'.length)}`;
};

/** Jour dans l'intervalle du stage. Une borne absente laisse l'intervalle ouvert. */
export const dansLaPeriode = (offre, periode, quand) => {
  if (!periode || periode === 'toutes') return true;
  const jour = jourIso(quand);
  const debut = jourIso(offre?.debut);
  const fin = jourIso(offre?.fin);
  if (!jour) return false;
  if (periode === 'enCours') {
    if (!debut && !fin) return false;
    if (debut && jour < debut) return false;
    if (fin && jour > fin) return false;
    return true;
  }
  if (periode === 'aVenir') return Boolean(debut) && debut > jour;
  if (periode === 'passees') return Boolean(fin) && fin < jour;
  return true;
};

const JOUR_MS = 86400000;

/** Publiée depuis moins de 7 jours. Sans date de publication, l'offre n'est pas « nouvelle ». */
export const estNouvelle = (offre, quand) => {
  const publiee = jourIso(String(offre?.publiee_le ?? '').slice(0, 10));
  const jour = jourIso(quand);
  if (!publiee || !jour) return false;
  const ecart = Math.round((Date.parse(`${jour}T00:00:00Z`) - Date.parse(`${publiee}T00:00:00Z`)) / JOUR_MS);
  return ecart >= 0 && ecart < 7;
};

/** Avec un montant fini, ou sans. Pas de seuil. */
export const selonGratification = (offre, filtre) => {
  if (!filtre || filtre === 'toutes') return true;
  const montant = offre?.gratification;
  const avec = montant !== null && montant !== undefined && montant !== '' && Number.isFinite(Number(montant));
  if (filtre === 'avec') return avec;
  if (filtre === 'sans') return !avec;
  return true;
};

const distanceDebut = (offre, quand) => {
  const debut = jourIso(offre?.debut);
  const jour = jourIso(quand);
  if (!debut || !jour) return Number.POSITIVE_INFINITY;
  return Math.abs(Date.parse(`${debut}T00:00:00Z`) - Date.parse(`${jour}T00:00:00Z`));
};

/** Trois tris. « recente » garde l'ordre du serveur (publication la plus récente). */
export const trierOffres = (offres, tri = 'recente', quand = null) => {
  const copie = [...(offres ?? [])];
  if (tri === 'entreprise') {
    return copie.sort((a, b) => String(a.entreprise ?? '').localeCompare(String(b.entreprise ?? ''), 'fr') || (Number(b.id) || 0) - (Number(a.id) || 0));
  }
  if (tri === 'debut') {
    return copie.sort((a, b) => distanceDebut(a, quand) - distanceDebut(b, quand) || (Number(b.id) || 0) - (Number(a.id) || 0));
  }
  return copie;
};

/**
 * Filtres du téléphone, sur la liste déjà reçue. Ni filière ni niveau ici :
 * ils sont partis avec `cheminOffres`.
 */
export const filtrerSurLeTelephone = (offres, { recherche = '', ville = null, periode = 'toutes', gratification = 'toutes', tri = 'recente', quand = null } = {}) => {
  let liste = filtrerOffres(offres, { recherche });
  if (ville) liste = liste.filter((offre) => String(offre.ville ?? '').trim() === ville);
  if (periode && periode !== 'toutes') liste = liste.filter((offre) => dansLaPeriode(offre, periode, quand));
  if (gratification && gratification !== 'toutes') liste = liste.filter((offre) => selonGratification(offre, gratification));
  return trierOffres(liste, tri, quand);
};

/**
 * Filtres qui réduisent la liste. Le tri n'en fait pas partie : il ne retire aucune offre.
 * La recherche reste dans la barre, hors de ce compte.
 */
export const nombreFiltresActifs = ({
  ville = null,
  niveau = null,
  periode = 'toutes',
  gratification = 'toutes',
  gardees = false,
} = {}) => [
  Boolean(ville),
  Boolean(niveau),
  Boolean(periode && periode !== 'toutes'),
  Boolean(gratification && gratification !== 'toutes'),
  Boolean(gardees),
].filter(Boolean).length;

/**
 * Hors connexion : la lecture déjà en cache, sinon la liste complète filtrée sur le téléphone
 * avec la filière et le niveau demandés. Rien n'est envoyé.
 */
export const offresDepuisCache = (stockFiltre, stockComplet, { idFiliere = null, niveau = null } = {}) => {
  if (Array.isArray(stockFiltre?.donnees)) return { offres: stockFiltre.donnees, le: stockFiltre.le ?? null };
  if (!Array.isArray(stockComplet?.donnees)) return null;
  return {
    offres: filtrerOffres(stockComplet.donnees, { id_filiere: idFiliere, niveau }),
    le: stockComplet.le ?? null,
  };
};

/** Le lien de candidature n'est proposé que s'il est en https. */
export const lienCandidature = (offre) => {
  const lien = typeof offre?.lien_candidature === 'string' ? offre.lien_candidature.trim() : '';
  if (!lien || !lienAutorise(lien)) return null;
  try {
    return new URL(lien).protocol === 'https:' ? lien : null;
  } catch {
    return null;
  }
};

/** Postuler : le lien https d'abord, sinon le courriel. */
export const postuler = (offre) => {
  const lien = lienCandidature(offre);
  if (lien) return { type: 'lien', valeur: lien };
  const courriel = typeof offre?.contact_email === 'string' ? offre.contact_email.trim() : '';
  return courriel ? { type: 'courriel', valeur: courriel } : null;
};

/** Carte : titre, entreprise, ville, dates, gratification. Jamais l'auteur, le jeton ni le statut. */
export const carteOffre = (offre) => ({
  titre: offre?.titre ?? null,
  entreprise: offre?.entreprise ?? null,
  ville: offre?.ville ?? null,
  dates: periodeOffre(offre),
  prix: prixOffre(offre),
});

/** Étiquettes de la carte : gratification (et son montant), niveau, « nouvelle » s'il y a lieu. */
export const etiquettesOffre = (offre, quand) => {
  const liste = [];
  const prix = prixOffre(offre);
  if (prix) liste.push({ cle: 'gratification', valeur: prix });
  const niveau = typeof offre?.niveau === 'string' ? offre.niveau.trim() : '';
  if (niveau) liste.push({ cle: 'niveau', valeur: niveau });
  if (estNouvelle(offre, quand)) liste.push({ cle: 'nouvelle' });
  return liste;
};
