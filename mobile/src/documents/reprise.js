/**
 * Décision de reprise d'un téléchargement (COU-05 N3) : ajouter, remplacer, recommencer ou s'arrêter.
 * Aucune entrée-sortie : `fichiers.js` fait les requêtes et écrit le `.part` ; ce module juge.
 */

/** Plafond d'une requête Range, en octets (1 Mio) : la mémoire ne garde jamais plus d'un morceau. */
export const TAILLE_MORCEAU = 1048576;

/** Adresses redemandées ou fichiers recommencés de suite, sans octet gagné, avant d'abandonner. */
export const RELANCES_MAX = 3;

const PLAGE = /^bytes\s+(\d+)-(\d+)\/(\d+|\*)$/i;

const tailleConnue = (valeur) => {
  const n = Number(valeur);
  return valeur != null && Number.isInteger(n) && n > 0 ? n : null;
};

/** `bytes debut-fin/total` lu, ou null si l'en-tête n'est pas une plage simple et cohérente. */
export const lirePlage = (entete) => {
  const trouve = PLAGE.exec(String(entete ?? '').trim());
  if (!trouve) return null;
  const debut = Number(trouve[1]);
  const fin = Number(trouve[2]);
  const total = trouve[3] === '*' ? null : Number(trouve[3]);
  if (fin < debut || (total !== null && total < fin + 1)) return null;
  return { debut, fin, total };
};

/** En-tête Range du prochain morceau, borné à 1 Mio. */
export const plageDemandee = (octets) => {
  const debut = Math.max(0, Number(octets) || 0);
  return `bytes=${debut}-${debut + TAILLE_MORCEAU - 1}`;
};

/**
 * Juge une réponse. Sans `tailleCorps` : les en-têtes seuls, avant d'écrire ; avec : après le corps.
 * Actions :
 * - ajouter : le corps suit l'octet gardé ;
 * - remplacer : `200`, le corps est le fichier entier, écrit depuis zéro ;
 * - recommencer : effacer le `.part`, redemander sans Range (mauvaise plage, `416`, autre `ETag`) ;
 * - redemander : `403`, adresse expirée, garder le `.part` et redemander `ouvrir` ;
 * - echec : autre statut, garder le `.part` pour l'essai suivant ;
 * - erreur : la taille contredit `file_size`, effacer, rien de lisible.
 * `octets` est la longueur du `.part` après le corps, `terminer` dit que le fichier est complet.
 */
export const decider = ({
  octetsGardes = 0,
  etagGarde = null,
  tailleAnnoncee = null,
  statut,
  contentRange = null,
  etag = null,
  tailleCorps = null,
}) => {
  const annoncee = tailleConnue(tailleAnnoncee);
  const gardes = Math.max(0, Number(octetsGardes) || 0);
  const arret = (action) => ({ action, etag: etagGarde, octets: gardes, total: annoncee, terminer: false });

  if (statut === 403) return arret('redemander');
  if (statut === 416) return arret('recommencer');

  if (statut === 200) {
    const suite = { action: 'remplacer', etag: etag ?? null, octets: 0, total: annoncee, terminer: false };
    if (tailleCorps == null) return suite;
    if (tailleCorps === 0 || (annoncee != null && tailleCorps !== annoncee)) return arret('erreur');
    return { ...suite, octets: tailleCorps, total: tailleCorps, terminer: true };
  }

  if (statut !== 206) return arret('echec');

  const plage = lirePlage(contentRange);
  if (!plage || plage.total == null || plage.debut !== gardes) return arret('recommencer');
  if (etagGarde && etag !== etagGarde) return arret('recommencer');
  if (annoncee != null && plage.total !== annoncee) return arret('erreur');

  const suite = { action: 'ajouter', etag: etagGarde || etag || null, octets: gardes, total: plage.total, terminer: false };
  if (tailleCorps == null) return suite;
  // Un corps plus long que sa plage n'est pas ce qu'annonce l'en-tête : on ne le garde pas
  if (tailleCorps > plage.fin - plage.debut + 1) return arret('recommencer');
  const octets = gardes + tailleCorps;
  if (octets > plage.total) return arret('erreur');
  return { ...suite, octets, terminer: octets === plage.total };
};

/** Fiche locale du `.part` : octets, ETag, taille annoncée. Jamais l'adresse signée. */
export const ficheReprise = ({ octets, etag }, tailleAnnoncee) => ({
  octets,
  etag: etag ?? null,
  taille: tailleConnue(tailleAnnoncee),
});

/**
 * Ce qu'on peut reprendre d'un `.part` de `tailleMorceau` octets, d'après sa fiche : `{ octets, etag }`,
 * ou null s'il faut l'effacer (pas de fiche, fiche illisible, document remplacé, morceau trop court ou trop long).
 * Les octets au-delà de la fiche sont gardés : ils ont été écrits après une plage déjà contrôlée.
 */
export const repriseValide = (fiche, tailleMorceau, tailleAnnoncee) => {
  if (!fiche || typeof fiche !== 'object' || !(tailleMorceau > 0)) return null;
  const notes = Number(fiche.octets);
  if (!Number.isInteger(notes) || notes < 0 || notes > tailleMorceau) return null;
  const annoncee = tailleConnue(tailleAnnoncee);
  if (tailleConnue(fiche.taille) !== annoncee) return null;
  if (annoncee != null && tailleMorceau > annoncee) return null;
  return { octets: tailleMorceau, etag: typeof fiche.etag === 'string' ? fiche.etag : null };
};
