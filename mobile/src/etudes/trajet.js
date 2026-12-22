// Rôle : minutes jusqu'au campus de la séance suivante. Rien si le campus est le même ou inconnu.
// TRAJET_ACTIF faux : la ligne reste dans le code, mais elle ne s'affiche pas et n'appelle rien.

/** Éteint pour la démo : le temps entre campus ne concerne pas l'école montrée. */
export const TRAJET_ACTIF = false;

const aLieu = (seance) => seance && !['annule', 'a_reprogrammer'].includes(seance.status);

/** Code du campus de la salle, ou chaîne vide. */
export const codeCampus = (seance) => {
  const code = seance?.raw?.salle?.campus?.code ?? seance?.salle?.campus?.code;
  return code ? String(code) : '';
};

/** La prochaine séance qui a lieu, après celle-ci. */
export const seanceSuivante = (seance, seances) => {
  const debut = seance?.start ? new Date(seance.start).getTime() : NaN;
  if (!Number.isFinite(debut)) return null;
  return (seances ?? [])
    .filter((autre) => aLieu(autre) && String(autre.id) !== String(seance.id) && autre.start && new Date(autre.start).getTime() > debut)
    .sort((a, b) => new Date(a.start) - new Date(b.start))[0] ?? null;
};

/**
 * Minutes du serveur pour deux campus différents : la paire renseignée, sinon le défaut.
 * Même campus, campus inconnu, ou aucun chiffre : null, la ligne ne s'affiche pas.
 */
export const minutesEntreCampus = (codeA, codeB, referentiel) => {
  if (!codeA || !codeB || codeA === codeB) return null;
  const trouve = (referentiel?.trajets ?? []).find((trajet) => {
    const a = trajet.campus_a?.code;
    const b = trajet.campus_b?.code;
    return (a === codeA && b === codeB) || (a === codeB && b === codeA);
  });
  const minutes = Number(trouve ? trouve.minutes : referentiel?.defaut_minutes);
  return Number.isFinite(minutes) ? minutes : null;
};

/** Minutes à afficher sous la salle, ou null. */
export const minutesJusquAuSuivant = (seance, seances, referentiel) =>
  minutesEntreCampus(codeCampus(seance), codeCampus(seanceSuivante(seance, seances)), referentiel);
