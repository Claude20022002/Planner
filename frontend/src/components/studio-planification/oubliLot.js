/**
 * Oubli des lots du studio à la déconnexion (EDT-09 E3b, relecture de sécurité du 24 déc.).
 * Module à part, de quelques lignes, pour que le contexte d'authentification l'importe sans
 * charger le code du lot (EP-19). Le lot vit dans sessionStorage sous `PREFIXE_LOT`.
 */

export const PREFIXE_LOT = 'planner.studio.lot.';

/** Retire du stockage chaque clé de lot du studio ; rend le nombre de clés retirées. */
export const oublierLotsDuStudio = (stockage = globalThis.sessionStorage) => {
  if (!stockage) return 0;
  const cles = [];
  for (let i = 0; i < stockage.length; i += 1) {
    const cle = stockage.key(i);
    if (cle?.startsWith(PREFIXE_LOT)) cles.push(cle);
  }
  for (const cle of cles) stockage.removeItem(cle);
  return cles.length;
};
