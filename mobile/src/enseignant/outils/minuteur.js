// Rôle : calculs du minuteur (MOB-30) : le reste se lit depuis l'heure de fin, il est donc juste après un verrouillage du téléphone.

export const DUREE_MIN_S = 10;
export const DUREE_MAX_S = 3 * 60 * 60;
/** Le nom donné au minuteur s'affiche sur l'écran verrouillé : court */
export const NOM_MAX = 40;

export const bornerDuree = (secondes) => Math.min(DUREE_MAX_S, Math.max(0, Math.round(Number(secondes)) || 0));

/** `fin` : l'instant de la fin quand il tourne ; `reste` : les millisecondes gardées quand il est arrêté */
export const pret = (secondes) => {
  const duree = bornerDuree(secondes) * 1000;
  return { duree, reste: duree, fin: null, enPause: false };
};

export const peutLancer = (m) => m.fin === null && m.duree >= DUREE_MIN_S * 1000 && m.reste > 0;

export const resteA = (m, maintenant) => (m.fin === null ? m.reste : Math.max(0, m.fin - maintenant));

export const lancer = (m, maintenant) => peutLancer(m) ? { ...m, fin: maintenant + m.reste, enPause: false } : m;

export const suspendre = (m, maintenant) => {
  const reste = resteA(m, maintenant);
  return m.fin !== null && reste > 0 ? { ...m, reste, fin: null, enPause: true } : m;
};

/** prêt, tourne, pause ou fini */
export const etatDe = (m, maintenant) => {
  if (m.fin !== null) return resteA(m, maintenant) > 0 ? 'tourne' : 'fini';
  return m.enPause ? 'pause' : 'pret';
};

const deux = (n) => String(n).padStart(2, '0');

/** 05:00, ou 1:05:00 au-delà d'une heure ; la seconde entamée compte encore */
export const ecrireReste = (ms) => {
  const total = Math.ceil(ms / 1000);
  const heures = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return heures ? `${heures}:${deux(minutes)}:${deux(total % 60)}` : `${deux(minutes)}:${deux(total % 60)}`;
};
