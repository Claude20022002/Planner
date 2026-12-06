/**
 * Décision de reprise d'un téléchargement : ajouter, remplacer ou recommencer.
 * Aucune entrée-sortie : le test tourne dans Node, sans Expo.
 */

/** Plafond d'une requête Range, en octets (1 Mio). */
export const TAILLE_MORCEAU = 1048576;

const PLAGE = /^bytes\s+(\d+)-(\d+)\/(\d+|\*)$/i;

const tailleConnue = (valeur) => {
  const n = Number(valeur);
  return Number.isInteger(n) && n > 0 ? n : null;
};

/** `bytes debut-fin/total`, ou null si l'en-tête n'est pas une plage simple. */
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

const arret = (action) => ({ action, etag: null, octets: 0, total: null, terminer: false });

/**
 * Juge une réponse. `tailleCorps` manquant : les en-têtes seuls (avant d'écrire).
 * Actions : ajouter, remplacer, effacer (reprendre sans Range), redemander (403, garder), erreur.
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

  if (statut === 403) {
    return { action: 'redemander', etag: etagGarde, octets: gardes, total: annoncee, terminer: false };
  }

  if (statut === 200) {
    if (tailleCorps == null) return { action: 'remplacer', etag: etag ?? null, octets: 0, total: annoncee, terminer: false };
    if (annoncee != null && tailleCorps !== annoncee) return arret('erreur');
    return { action: 'remplacer', etag: etag ?? null, octets: tailleCorps, total: annoncee ?? tailleCorps, terminer: true };
  }

  if (statut !== 206) return arret('effacer');

  const plage = lirePlage(contentRange);
  if (!plage || plage.debut !== gardes) return arret('effacer');
  if (etagGarde && etag !== etagGarde) return arret('effacer');
  if (plage.total == null) return arret('effacer');
  if (annoncee != null && plage.total !== annoncee) return arret('erreur');

  const longueur = plage.fin - plage.debut + 1;
  if (tailleCorps == null) {
    return { action: 'ajouter', etag: etagGarde || etag || null, octets: gardes, total: plage.total, terminer: false };
  }
  if (tailleCorps !== longueur) return arret('effacer');
  const octets = gardes + tailleCorps;
  if (octets > plage.total) return arret('erreur');
  return {
    action: 'ajouter',
    etag: etagGarde || etag || null,
    octets,
    total: plage.total,
    terminer: octets === plage.total,
  };
};

const joindre = (debut, suite) => {
  const octets = new Uint8Array(debut.length + suite.length);
  octets.set(debut, 0);
  octets.set(suite, debut.length);
  return octets;
};

/** Applique la décision à un morceau en mémoire. La copie lisible n'existe qu'une fois terminée. */
export const appliquer = (morceau, corps, decision) => {
  if (decision.action === 'ajouter') {
    const octets = joindre(morceau, corps);
    return { octets, lisible: decision.terminer ? octets : null };
  }
  if (decision.action === 'remplacer') {
    return { octets: corps, lisible: decision.terminer ? corps : null };
  }
  if (decision.action === 'redemander') return { octets: morceau, lisible: null };
  return { octets: new Uint8Array(0), lisible: null };
};

/** « Annuler » efface. Une coupure ou une erreur réseau garde le morceau. */
export const effetAnnulation = (annule) => (annule ? 'effacer' : 'garder');

export const estMorceau = (nom) => /\.part$/.test(String(nom)) || /\.reprise\.json$/.test(String(nom));

/**
 * Ce que `dejaTelecharge` retient : la copie lisible, jamais le `.part`, même non vide.
 * `retenu` est l'objet lisible, ou null.
 */
export const copieRetenue = (lisible, morceau) => {
  if (morceau?.existe && morceau.taille > 0 && estMorceau(morceau.nom) && lisible?.nom === morceau.nom) return null;
  if (lisible?.existe && lisible.taille > 0 && !estMorceau(lisible.nom)) return lisible;
  return null;
};

/** Fiche locale : octets, ETag, taille annoncée. Jamais l'adresse signée. */
export const ficheReprise = (etat, taille) => ({
  octets: etat.octets,
  etag: etat.etag ?? null,
  taille: tailleConnue(taille),
});
