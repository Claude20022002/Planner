// Rôle : aléa et identifiants du hors-ligne (MOB-08), fonctions pures vérifiables sans appareil : le
// trousseau et la base, eux, ne le sont pas.
/**
 * Rien d'autre que ces fonctions : elles servent à tirer l'appareil, la clé du coffre et le lot, qui
 * ne doivent jamais venir d'un générateur prévisible.
 */

/** Octets tirés au hasard par la source cryptographique de la plateforme ; refus si elle manque. */
export const octets = (taille) => {
  const source = globalThis.crypto;
  if (typeof source?.getRandomValues !== 'function') throw new Error('ALEA_INDISPONIBLE');
  const valeurs = new Uint8Array(taille);
  source.getRandomValues(valeurs);
  return valeurs;
};

export const hexa = (valeurs) => Array.from(valeurs, (o) => o.toString(16).padStart(2, '0')).join('');

/**
 * UUID v4 tiré au hasard : c'est le format exact que le serveur accepte pour l'appareil
 * (`backend/services/presences/repereHorsLigne.js`, `UUID`) et pour l'identifiant d'un lot.
 */
export const uuidV4 = () => {
  const valeurs = octets(16);
  valeurs[6] = (valeurs[6] & 0x0f) | 0x40; // version 4
  valeurs[8] = (valeurs[8] & 0x3f) | 0x80; // variante RFC 4122
  const texte = hexa(valeurs);
  return `${texte.slice(0, 8)}-${texte.slice(8, 12)}-${texte.slice(12, 16)}-${texte.slice(16, 20)}-${texte.slice(20)}`;
};
