/**
 * Alea et identifiants du hors-ligne (MOB-08). Rien d'autre : ces fonctions sont pures et vérifiables
 * sans appareil, alors que le trousseau et la base, eux, ne le sont pas.
 */

/** Octets tirés au hasard, par la source cryptographique de la plateforme quand elle existe. */
export const octets = (taille) => {
  const valeurs = new Uint8Array(taille);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(valeurs);
  else for (let i = 0; i < taille; i += 1) valeurs[i] = Math.floor(Math.random() * 256);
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
