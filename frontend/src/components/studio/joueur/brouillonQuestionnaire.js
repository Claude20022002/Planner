/**
 * Brouillon d'un questionnaire (QJE-14c, § 4.2) : gardé dans l'onglet seulement (sessionStorage), sous
 * le compte et la passation, effacé à l'envoi et à la déconnexion. Sur un poste partagé, le suivant ne
 * le lit pas. Module court et sans dépendance : le contexte d'authentification l'importe.
 */
export const PREFIXE_BROUILLON = 'planner.questionnaire.brouillon.';

const stockageDeLOnglet = () => {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    // Stockage refusé par le navigateur : les réponses restent en mémoire
    return null;
  }
};

const cle = (idUser, idSession) => `${PREFIXE_BROUILLON}${idUser}.${idSession}`;

export const lireBrouillon = (idUser, idSession, stockage = stockageDeLOnglet()) => {
  try {
    const lu = JSON.parse(stockage?.getItem(cle(idUser, idSession)) ?? 'null');
    return lu && typeof lu === 'object' && !Array.isArray(lu) ? lu : null;
  } catch {
    return null;
  }
};

export const garderBrouillon = (idUser, idSession, reponses, stockage = stockageDeLOnglet()) => {
  try {
    stockage?.setItem(cle(idUser, idSession), JSON.stringify(reponses));
  } catch {
    // Quota atteint : les réponses restent en mémoire
  }
};

export const oublierBrouillon = (idUser, idSession, stockage = stockageDeLOnglet()) => stockage?.removeItem(cle(idUser, idSession));

/** Déconnexion : retire tous les brouillons, de tous les comptes. Rend leur nombre. */
export const oublierBrouillons = (stockage = stockageDeLOnglet()) => {
  if (!stockage) return 0;
  const cles = Array.from({ length: stockage.length }, (_, i) => stockage.key(i)).filter((c) => c?.startsWith(PREFIXE_BROUILLON));
  cles.forEach((c) => stockage.removeItem(c));
  return cles.length;
};
