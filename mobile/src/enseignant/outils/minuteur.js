// Rôle : calculs du minuteur (MOB-30) : le reste se lit depuis l'heure de fin, il est donc juste après un verrouillage du téléphone.

export const DUREE_MIN_S = 10;
export const DUREE_MAX_S = 3 * 60 * 60;
export const DUREES_MIN = [5, 10, 15];

export const bornerDuree = (secondes) => Math.min(DUREE_MAX_S, Math.max(DUREE_MIN_S, Math.round(Number(secondes)) || DUREE_MIN_S));

/** `fin` : l'instant de la fin quand il tourne ; `reste` : les millisecondes gardées quand il est arrêté */
export const pret = (secondes) => ({ duree: bornerDuree(secondes) * 1000, reste: bornerDuree(secondes) * 1000, fin: null });

export const resteA = (m, maintenant) => (m.fin === null ? m.reste : Math.max(0, m.fin - maintenant));

export const lancer = (m, maintenant) => ({ ...m, fin: maintenant + resteA(m, maintenant) });

export const suspendre = (m, maintenant) => ({ ...m, reste: resteA(m, maintenant), fin: null });

/** prêt, tourne, pause ou fini */
export const etatDe = (m, maintenant) => {
  const reste = resteA(m, maintenant);
  if (!reste) return 'fini';
  if (m.fin !== null) return 'tourne';
  return reste === m.duree ? 'pret' : 'pause';
};

const deux = (n) => String(n).padStart(2, '0');

/** 05:00, ou 1:05:00 au-delà d'une heure ; la seconde entamée compte encore */
export const ecrireReste = (ms) => {
  const total = Math.ceil(ms / 1000);
  const heures = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return heures ? `${heures}:${deux(minutes)}:${deux(total % 60)}` : `${deux(minutes)}:${deux(total % 60)}`;
};
